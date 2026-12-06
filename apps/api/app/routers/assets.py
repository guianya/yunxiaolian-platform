"""数据资产管理与共享授权路由。"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user, require_roles
from ..models import AssetAuthorization, AuditLog, DataAsset, User
from ..schemas import AuthorizeIn, DataAssetIn

router = APIRouter(tags=["assets"])


def _asset_out(a: DataAsset) -> dict:
    return {
        "id": a.id,
        "name": a.name,
        "category": a.category,
        "level": a.level,
        "owner": a.owner,
        "format": a.format,
        "recordCount": a.record_count,
        "maskingRule": a.masking_rule,
        "description": a.description,
        "status": a.status,
    }


@router.get("/assets")
def list_assets(level: str | None = None, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = select(DataAsset).where(DataAsset.status == "active")
    if level:
        stmt = stmt.where(DataAsset.level == level)
    # 涉密资产仅管理员与资产所有方可见
    if user.role != "admin":
        stmt = stmt.where(DataAsset.level != "secret")
    return [_asset_out(a) for a in db.scalars(stmt.order_by(DataAsset.id.desc())).all()]


@router.post("/assets", status_code=201)
def create_asset(
    body: DataAssetIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school", "admin")),
):
    asset = DataAsset(**body.model_dump(), owner=body.owner or user.name)
    db.add(asset)
    db.add(AuditLog(actor=user.name, action="登记数据资产", target=body.name, detail=f"分级: {body.level}"))
    db.commit()
    db.refresh(asset)
    return _asset_out(asset)


@router.post("/assets/{asset_id}/authorize", status_code=201)
def authorize_asset(
    asset_id: int,
    body: AuthorizeIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    asset = db.get(DataAsset, asset_id)
    if asset is None:
        raise HTTPException(404, "资产不存在")
    if asset.level == "secret" and user.role != "admin":
        raise HTTPException(403, "涉密资产仅管理员可授权")
    auth = AssetAuthorization(asset_id=asset_id, grantee=body.grantee, scope=body.scope, expire_at=body.expire_at)
    db.add(auth)
    db.add(AuditLog(actor=user.name, action="资产授权", target=asset.name, detail=f"授权给 {body.grantee}（{body.scope}）"))
    db.commit()
    db.refresh(auth)
    return {"id": auth.id, "assetId": auth.asset_id, "grantee": auth.grantee, "scope": auth.scope, "status": auth.status, "expireAt": auth.expire_at}


@router.get("/authorizations")
def list_authorizations(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(select(AssetAuthorization).order_by(AssetAuthorization.id.desc())).all()
    return [
        {"id": r.id, "assetId": r.asset_id, "grantee": r.grantee, "scope": r.scope, "status": r.status, "expireAt": r.expire_at}
        for r in rows
    ]
