from typing import Literal, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.approvals import service
from app.auth.service import require_role

router = APIRouter(prefix="/api/approvals", tags=["approvals"])


class DecisionBody(BaseModel):
    decision: Literal["approved", "rejected"]
    comment: Optional[str] = Field(default=None, max_length=500)


@router.get("/pending")
def pending(manager: dict = Depends(require_role("manager"))):
    return service.list_pending(manager["id"])


@router.post("/{request_id}/decision")
def decision(request_id: int, body: DecisionBody, manager: dict = Depends(require_role("manager"))):
    return service.decide(manager["id"], request_id, body.decision, body.comment)
