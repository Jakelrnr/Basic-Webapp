from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import delete, insert, select

from Auth_manager import get_curr_user
from models import tables
from user_db import engine

tickets = tables["tickets"]
audit = tables["audit_log"]

router = APIRouter(prefix="/api/tickets", tags=["tickets"])


class TicketCreate(BaseModel):
    subject: str
    message: str

@router.get("")
def list_tickets(curr_user=Depends(get_curr_user)):
    with engine.connect() as conn:
       rows = conn.execute(
           select(tickets)
           .where(tickets.c.user_id == curr_user["id"])
           .order_by(tickets.c.id.desc())).mappings().all()
       
    return [
        {
            "id":r["id"],
            "subject":r["subject"],
            "message":r["message"],
            "status":r["status"] or "open",
            "created_at":r["created_at"].isoformat() if r["created_at"] else None
        }
        for r in rows
    ]

@router.post("",status_code=status.HTTP_201_CREATED)
def create_ticket(body:TicketCreate,user=Depends(get_curr_user)):
    subject = body.subject.strip()
    message = body.message.strip()
    if not subject or not message:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Subject and message cannot be empty")

    now = datetime.now(timezone.utc)

    with engine.begin() as conn:
        res = conn.execute(
            insert(tickets).values(
                user_id=user["id"],
                subject=subject,
                message=message,
                status="open",
                created_at=now,
            )
        )
        ticket_id=res.inserted_primary_key[0]
        conn.execute(
            insert(audit).values(
                user_id=user["id"],
                action="create_ticket",
                detail=f"Created support ticket #{ticket_id}: {subject}",
                created_at=now,
            )
        )
    return {
        "id": ticket_id,
        "subject": subject,
        "message": message,
        "status": "open",
    }


@router.delete("/{ticket_id}")
def delete_ticket(ticket_id: int, user=Depends(get_curr_user)):

    with engine.begin() as conn:
        existing = conn.execute(
            select(tickets).where(
                tickets.c.id == ticket_id,
                tickets.c.user_id == user["id"],
            )
        ).mappings().first()

        if not existing:
            raise HTTPException(status_code=404, detail="Ticket not found")

        conn.execute(delete(tickets).where(tickets.c.id == ticket_id))
        conn.execute(
            insert(audit).values(
                user_id=user["id"],
                action="delete_ticket",
                detail=f"Deleted support ticket #{ticket_id}",
                created_at=datetime.now(timezone.utc),
            )
        )

    return {"ok": True, "deleted_id": ticket_id}