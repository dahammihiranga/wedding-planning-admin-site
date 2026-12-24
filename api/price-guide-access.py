"""Temporary Price Guide grants; does not modify package or login data."""
import hashlib
import json
import os
import re
import secrets

from fastapi import FastAPI, Header, HTTPException, Request, Response
from pydantic import BaseModel, StrictInt, ValidationError
from typing import Literal

from api.auth_utils import db, require_auth

app = FastAPI()
CLIENT_MINUTES = {30, 60, 120, 360, 1440, 10080}
ADMIN_SECONDS = 8 * 60 * 60
ADMIN_TICKET_SECONDS = 120
CLIENT_ACTIVATE_SECONDS = 24 * 60 * 60
GUIDE_URL = "https://priceguide.chathuweddingplanners.com"


class IssuePayload(BaseModel):
    kind: Literal["client", "admin"] = "client"
    duration_minutes: StrictInt = 60


class ActivatePayload(BaseModel):
    token: str


def digest(token):
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def require_website_key(x_price_guide_key: str = Header(default="")):
    expected = os.environ.get("PRICE_GUIDE_READ_KEY", "")
    if not expected or not secrets.compare_digest(
        expected.encode(), x_price_guide_key.encode()
    ):
        raise HTTPException(401, "Unauthorized")

def snapshot_packages(client):
    result = client.execute(
        """SELECT id,name,subtitle,description,price,offer_price,
                  currency,features,show_price
           FROM price_guide_packages
           WHERE is_archived=0 AND is_published=1
           ORDER BY display_order,id"""
    )

    packages = []

    for i, row in enumerate(result.rows, 1):
        item = dict(zip(result.columns, row))

        item["features"] = json.loads(item["features"])
        item["number"] = str(i).zfill(2)

        if not item.pop("show_price"):
            item["price"] = None
            item["offer_price"] = None

        packages.append(item)

    return json.dumps(packages, ensure_ascii=False)

def issue(payload: IssuePayload, response: Response):
    response.headers["Cache-Control"] = "no-store"
    if payload.kind == "client":
        if payload.duration_minutes not in CLIENT_MINUTES:
            raise HTTPException(422, "Unsupported access duration")
        duration = payload.duration_minutes * 60
        activation_window = CLIENT_ACTIVATE_SECONDS
    else:
        duration = ADMIN_SECONDS
        activation_window = ADMIN_TICKET_SECONDS

    token = secrets.token_urlsafe(32)
    client = db()
    try:
        # Opportunistic cleanup; never retain expired grants as history.
        client.execute(
            """DELETE FROM price_guide_access_links
               WHERE COALESCE(expires_at, activate_by) <= unixepoch()
                  OR (kind='admin' AND activated_at IS NOT NULL)"""
        )
        packages_json = (
            snapshot_packages(client)
            if payload.kind == "client"
            else None
        )

        client.execute(
        """INSERT INTO price_guide_access_links
       (
           token_hash,
           kind,
           duration_seconds,
           activate_by,
           packages_json
       )
       VALUES (?, ?, ?, unixepoch() + ?, ?)""",
    [
        digest(token),
        payload.kind,
        duration,
        activation_window,
        packages_json
    ],
)
    finally:
        client.close()

    # URL fragment is not sent in HTTP requests or normal referrer headers.
    fragment = "admin" if payload.kind == "admin" else "token"
    return {"url": f"{GUIDE_URL}/access#{fragment}={token}"}


def activate(payload: ActivatePayload, response: Response):
    response.headers["Cache-Control"] = "no-store"
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", payload.token):
        raise HTTPException(403, "Invalid or expired link")

    client = db()
    try:
        # One atomic statement: concurrent first visits cannot reset expiry.
        # Admin tickets are single-use; client links can be reopened until expiry.
        result = client.execute(
            """UPDATE price_guide_access_links
               SET activated_at = COALESCE(activated_at, unixepoch()),
                   expires_at = COALESCE(expires_at, unixepoch() + duration_seconds)
               WHERE token_hash = ?
                    AND (kind = 'admin' OR packages_json IS NOT NULL)
                    AND (
                      (activated_at IS NULL AND activate_by > unixepoch())
                      OR
                      (kind = 'client' AND activated_at IS NOT NULL
                       AND expires_at > unixepoch())
                 )
               RETURNING kind, expires_at""",
            [digest(payload.token)],
        )
        if not result.rows:
            raise HTTPException(403, "Invalid or expired link")
        kind, expires_at = result.rows[0]

        return {
            "kind": kind,
            "expires_at": int(expires_at),
            "snapshot_id": (
                digest(payload.token)
                if kind == "client"
                else None
            ),
        }
    finally:
        client.close()


@app.post("/api/price-guide-access")
def access(request: Request, response: Response, payload: dict,
           action: Literal["issue", "activate"] = "issue",
           x_price_guide_key: str = Header(default="")):
    try:
        if action == "activate":
            require_website_key(x_price_guide_key)
            return activate(ActivatePayload.model_validate(payload), response)
        require_auth(request)
        return issue(IssuePayload.model_validate(payload), response)
    except ValidationError:
        # Avoid returning submitted tokens or other input in validation errors.
        raise HTTPException(422, "Invalid access request")


handler = app
