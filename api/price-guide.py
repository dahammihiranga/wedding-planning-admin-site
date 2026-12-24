import json
import re
import uuid
import os
import secrets
from fastapi import FastAPI, Depends, HTTPException, Header, Response, Request
from pydantic import BaseModel, Field, StrictInt
from api.auth_utils import db, require_auth

app = FastAPI()

class Package(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    subtitle: str = Field(default='', max_length=160)
    description: str = Field(default='', max_length=3000)
    price: StrictInt | None = None
    offer_price: StrictInt | None = None
    features: list[str] = Field(default_factory=list, max_length=100)
    display_order: StrictInt = Field(default=1, ge=1, le=9999)
    show_price: bool = True
    is_published: bool = True

def values(p):
    if not p.name.strip() or any(not f.strip() or len(f)>500 for f in p.features):
        raise HTTPException(422, 'Invalid name or inclusion')
    if p.price is not None and not 0 <= p.price <= 1000000000:
        raise HTTPException(422, 'Invalid regular price')
    if p.offer_price is not None and (p.price is None or not 0 <= p.offer_price < p.price):
        raise HTTPException(422, 'Offer must be lower than regular price')
    return [p.name.strip(), p.subtitle.strip(), p.description.strip(), p.price, p.offer_price, json.dumps(list(dict.fromkeys(f.strip() for f in p.features))), p.display_order, int(p.show_price), int(p.is_published)]

def rows(client, public=False):
    sql = 'SELECT id,name,subtitle,description,price,offer_price,currency,features,display_order,show_price,is_published FROM price_guide_packages WHERE is_archived=0'
    if public: sql += ' AND is_published=1'
    result = client.execute(sql+' ORDER BY display_order,id')
    out=[]
    for i,row in enumerate(result.rows,1):
        item=dict(zip(result.columns,row)); item['features']=json.loads(item['features'])
        if public:
            item['number']=str(i).zfill(2)
            if not item['show_price']: item['price']=item['offer_price']=None
            for k in ('display_order','show_price','is_published'): item.pop(k)
        else:
            for k in ('show_price','is_published'): item[k]=bool(item[k])
        out.append(item)
    return out

@app.get('/api/price-guide')
def read(
    request: Request,
    response: Response,
    view: str = 'admin',
    x_price_guide_key: str = Header(default=''),
    x_price_guide_snapshot: str = Header(default=''),
):
    if view in ('public', 'snapshot'):
        key = os.environ.get('PRICE_GUIDE_READ_KEY', '')

        if not key or not secrets.compare_digest(
            key.encode(),
            x_price_guide_key.encode()
        ):
            raise HTTPException(401, 'Unauthorized')

    elif view == 'admin':
        require_auth(request)

    else:
        raise HTTPException(400, 'Invalid view')

    response.headers['Cache-Control'] = 'no-store'

    client = db()

    try:
        if view == 'snapshot':

            if not re.fullmatch(
                r'[a-f0-9]{64}',
                x_price_guide_snapshot
            ):
                raise HTTPException(
                    403,
                    'Invalid or expired guide'
                )

            result = client.execute(
                """SELECT packages_json
                   FROM price_guide_access_links
                   WHERE token_hash = ?
                     AND kind = 'client'
                     AND activated_at IS NOT NULL
                     AND expires_at > unixepoch()
                     AND packages_json IS NOT NULL""",
                [x_price_guide_snapshot],
            )

            if not result.rows:
                raise HTTPException(
                    403,
                    'Invalid or expired guide'
                )

            return {
                'packages': json.loads(result.rows[0][0])
            }

        return {
            'packages': rows(client, view == 'public')
        }

    finally:
        client.close()

@app.post('/api/price-guide', dependencies=[Depends(require_auth)])
def create(p: Package):
    v=values(p); id=uuid.uuid4().hex
    client=db()
    try:
        client.execute('INSERT INTO price_guide_packages (id,name,subtitle,description,price,offer_price,features,display_order,show_price,is_published) VALUES (?,?,?,?,?,?,?,?,?,?)',[id,*v])
        return {'success':True,'id':id}
    finally: client.close()

@app.put('/api/price-guide', dependencies=[Depends(require_auth)])
def update(id: str, p: Package):
    v=values(p); client=db()
    try:
        result=client.execute('UPDATE price_guide_packages SET name=?,subtitle=?,description=?,price=?,offer_price=?,features=?,display_order=?,show_price=?,is_published=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND is_archived=0',[*v,id])
        if not result.rows_affected: raise HTTPException(404,'Package not found')
        return {'success':True,'id':id}
    finally: client.close()

@app.delete('/api/price-guide', dependencies=[Depends(require_auth)])
def archive(id: str):
    client=db()
    try:
        result=client.execute('UPDATE price_guide_packages SET is_archived=1,is_published=0,updated_at=CURRENT_TIMESTAMP WHERE id=? AND is_archived=0',[id])
        if not result.rows_affected: raise HTTPException(404,'Package not found')
        return {'success':True}
    finally: client.close()

handler=app
