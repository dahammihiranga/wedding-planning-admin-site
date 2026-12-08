import os
import json
import re

from fastapi import FastAPI, Depends, HTTPException, Query
from libsql_client import create_client_sync
from pydantic import BaseModel
from typing import List

from api.auth_utils import require_auth

app = FastAPI(dependencies=[Depends(require_auth)])


def client_open():
    return create_client_sync(
        url=os.environ["TURSO_DATABASE_URL"],
        auth_token=os.environ["TURSO_AUTH_TOKEN"],
    )


class AgendaActivity(BaseModel):
    activity: str
    start_time: str
    end_time: str = ""


class AgendaSave(BaseModel):
    inquiry_id: int
    wedding_day: int = 1
    activities: List[AgendaActivity]


def validate_time(value):
    return bool(re.fullmatch(r"(?:[01]\d|2[0-3]):[0-5]\d", value))


def validate_wedding(client, inquiry_id, wedding_day):
    if wedding_day not in (1, 2):
        raise HTTPException(400, "Invalid wedding day")

    result = client.execute(
        """
        SELECT wedding_date, wedding_date_2, status
        FROM inquiries
        WHERE id = ?
        """,
        [inquiry_id],
    )

    if not result.rows:
        raise HTTPException(404, "Wedding not found")

    wedding_date, wedding_date_2, status = result.rows[0]

    if status not in ("Confirmed", "Completed"):
        raise HTTPException(400, "Wedding is not confirmed")

    if wedding_day == 1 and not wedding_date:
        raise HTTPException(400, "Wedding date is missing")

    if wedding_day == 2 and not wedding_date_2:
        raise HTTPException(400, "Second wedding date is missing")


def get_activity_suggestions():
    client = client_open()

    try:
        result = client.execute("""
            SELECT activity_name
            FROM wedding_agenda_activity_library
            ORDER BY activity_name COLLATE NOCASE
            """)

        return {
            "success": True,
            "suggestions": [row[0] for row in result.rows],
        }

    finally:
        client.close()


@app.get("/api/wedding-agenda")
async def get_wedding_agenda(
    inquiry_id: int = Query(None),
    wedding_day: int = Query(1, ge=1, le=2),
    action: str = Query("agenda"),
):
    if action == "suggestions":
        return get_activity_suggestions()

    if inquiry_id is None:
        raise HTTPException(400, "Inquiry ID is required")

    client = client_open()

    try:
        validate_wedding(client, inquiry_id, wedding_day)

        result = client.execute(
            """
            SELECT activities, updated_at
            FROM wedding_agendas
            WHERE inquiry_id = ? AND wedding_day = ?
            """,
            [inquiry_id, wedding_day],
        )

        if not result.rows:
            return {
                "success": True,
                "activities": [],
                "updated_at": None,
            }

        return {
            "success": True,
            "activities": json.loads(result.rows[0][0]),
            "updated_at": result.rows[0][1],
        }

    finally:
        client.close()


@app.put("/api/wedding-agenda")
async def save_wedding_agenda(data: AgendaSave):

    if len(data.activities) > 200:
        raise HTTPException(400, "Too many activities")

    activities = []

    for item in data.activities:
        activity = item.activity.strip()

        if not activity or len(activity) > 300:
            raise HTTPException(400, "Invalid activity name")

        if not validate_time(item.start_time):
            raise HTTPException(400, "Invalid start time")

        if item.end_time and not validate_time(item.end_time):
            raise HTTPException(400, "Invalid end time")

        activities.append(
            {
                "activity": activity,
                "start_time": item.start_time,
                "end_time": item.end_time,
            }
        )

    client = client_open()

    try:
        validate_wedding(
            client,
            data.inquiry_id,
            data.wedding_day,
        )

        client.execute(
            """
            INSERT INTO wedding_agendas (
                inquiry_id,
                wedding_day,
                activities
            )
            VALUES (?, ?, ?)
            ON CONFLICT(inquiry_id, wedding_day)
            DO UPDATE SET
                activities = excluded.activities,
                updated_at = CURRENT_TIMESTAMP
            """,
            [
                data.inquiry_id,
                data.wedding_day,
                json.dumps(activities, ensure_ascii=False),
            ],
        )

        # Remember activity names for future wedding agendas.
        try:
            for item in activities:
                client.execute(
                    """
                    INSERT OR IGNORE INTO
                    wedding_agenda_activity_library (
                        activity_name
                    )
                    VALUES (?)
                    """,
                    [item["activity"]],
                )

            suggestion_result = client.execute("""
                SELECT activity_name
                FROM wedding_agenda_activity_library
                ORDER BY activity_name COLLATE NOCASE
                """)

            suggestions = [row[0] for row in suggestion_result.rows]

        except Exception as error:
            print("Activity library update failed:", error)
            suggestions = None

        return {
            "success": True,
            "message": "Wedding agenda saved successfully",
            "suggestions": suggestions,
        }

    finally:
        client.close()
