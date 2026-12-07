from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import delete, insert, select

from Auth_manager import get_curr_user
from models import tables
from user_db import engine

bookings = tables["bookings"]
audit = tables["audit_log"]

router = APIRouter(prefix="/api/bookings", tags=["bookings"])

SERVICES = [
    {
        "id": "home-energy-audit",
        "name": "Home Energy Audit",
        "duration": "45 min",
        "estimated_savings": "Up to 420 kg CO₂e/yr",
        "description": "Review heating, insulation, and appliance usage with an advisor.",
    },
    {
        "id": "solar-heat-pump",
        "name": "Solar & Heat Pump Consult",
        "duration": "30 min",
        "estimated_savings": "Up to 1,100 kg CO₂e/yr",
        "description": "Assess roof suitability, local grants, and heat pump sizing.",
    },
    {
        "id": "commute-ev-review",
        "name": "Commute & EV Transition Check",
        "duration": "30 min",
        "estimated_savings": "Up to 650 kg CO₂e/yr",
        "description": "Compare EV charging tariffs, transit options, and yearly travel emissions.",
    },
    {
        "id": "smart-meter-setup",
        "name": "Smart Tariff & Meter Setup",
        "duration": "20 min",
        "estimated_savings": "Up to 240 kg CO₂e/yr",
        "description": "Optimise off-peak electricity schedules and smart thermostat routines.",
    },
]


class BookingCreate(BaseModel):
    service_name: str
    booking_date: str
    time_slot: str
    notes: Optional[str] = ""


@router.get("/services")
def list_services():
    """Publicly list available consultation services for all website visitors."""
    return {"services": SERVICES}


@router.get("")
def list_my_bookings(user=Depends(get_curr_user)):
    """Return bookings for the signed-in user."""
    with engine.connect() as conn:
        rows = conn.execute(
            select(bookings)
            .where(bookings.c.user_id == user["id"])
            .order_by(bookings.c.id.desc())
        ).mappings().all()

    return {
        "bookings": [
            {
                "id": r["id"],
                "service_name": r["service_name"],
                "booking_date": r["booking_date"],
                "time_slot": r["time_slot"],
                "notes": r["notes"] or "",
                "status": r["status"] or "confirmed",
                "created_at": r["created_at"].isoformat() if hasattr(r["created_at"], "isoformat") else str(r["created_at"] or ""),
            }
            for r in rows
        ]
    }


@router.post("")
def create_booking(body: BookingCreate, user=Depends(get_curr_user)):
    """Create a booking for the signed-in user."""
    service_name = body.service_name.strip()
    booking_date = body.booking_date.strip()
    time_slot = body.time_slot.strip()
    notes = (body.notes or "").strip()

    if not service_name or not booking_date or not time_slot:
        raise HTTPException(status_code=400, detail="Service, date, and time slot are required")

    now = datetime.now(timezone.utc)
    with engine.begin() as conn:
        res = conn.execute(
            insert(bookings).values(
                user_id=user["id"],
                service_name=service_name,
                booking_date=booking_date,
                time_slot=time_slot,
                notes=notes,
                status="confirmed",
                created_at=now,
            )
        )
        booking_id = res.inserted_primary_key[0]

        conn.execute(
            insert(audit).values(
                user_id=user["id"],
                action="create_booking",
                detail=f"Booked {service_name} on {booking_date} at {time_slot}",
                created_at=now,
            )
        )

    return {
        "ok": True,
        "booking": {
            "id": booking_id,
            "service_name": service_name,
            "booking_date": booking_date,
            "time_slot": time_slot,
            "notes": notes,
            "status": "confirmed",
            "created_at": now.isoformat(),
        },
    }


@router.delete("/{booking_id}")
def cancel_booking(booking_id: int, user=Depends(get_curr_user)):
    """Cancel a booking owned by the signed-in user."""
    with engine.begin() as conn:
        existing = conn.execute(
            select(bookings).where(bookings.c.id == booking_id, bookings.c.user_id == user["id"])
        ).mappings().first()

        if not existing:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")

        conn.execute(delete(bookings).where(bookings.c.id == booking_id))
        conn.execute(
            insert(audit).values(
                user_id=user["id"],
                action="cancel_booking",
                detail=f"Cancelled booking #{booking_id} ({existing['service_name']})",
                created_at=datetime.now(timezone.utc),
            )
        )

    return {"ok": True, "deleted_id": booking_id}
