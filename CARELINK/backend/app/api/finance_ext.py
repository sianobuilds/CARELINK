import uuid
import csv
import io

from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.services.carelink_store import get_db
from app.models.finance_ext import (
    FinanceInvoice, FinancePayment,
    FinanceExpense, NurseSettlement
)
from app.api.security_ext import current_account, require_roles

router = APIRouter(prefix="/api/v2/finance", tags=["Finance & Settlement"])


class InvoiceInput(BaseModel):
    billing_month: str = Field(pattern=r"^\d{4}-\d{2}$")
    customer_name: str = Field(min_length=1, max_length=150)
    description: str = ""
    subtotal: Decimal = Field(ge=0)
    tax: Decimal = Field(ge=0)
    due_date: datetime | None = None


class PaymentInput(BaseModel):
    amount: Decimal = Field(gt=0)
    payment_method: str = "manual"
    transaction_reference: str | None = None


class ExpenseInput(BaseModel):
    category: str
    description: str
    amount: Decimal = Field(gt=0)
    expense_date: datetime | None = None


class SettlementInput(BaseModel):
    nurse_id: int
    billing_month: str = Field(pattern=r"^\d{4}-\d{2}$")
    visit_count: int = Field(ge=0)
    base_amount: Decimal = Field(ge=0)
    adjustment_amount: Decimal = Decimal("0")
    memo: str | None = None


def money(value):
    return float(value or 0)


def invoice_dict(x):
    return {
        "id": x.id,
        "invoice_no": x.invoice_no,
        "billing_month": x.billing_month,
        "customer_name": x.customer_name,
        "description": x.description,
        "subtotal": money(x.subtotal),
        "tax": money(x.tax),
        "total": money(x.total),
        "status": x.status,
        "due_date": x.due_date.isoformat() if x.due_date else None,
        "created_at": x.created_at.isoformat()
    }


# ------------------------------
# INVOICES
# ------------------------------

@router.get("/invoices")
def list_invoices(
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    rows = db.query(FinanceInvoice).filter_by(
        center_id=account.center_id
    ).order_by(FinanceInvoice.created_at.desc()).all()

    return [invoice_dict(x) for x in rows]


@router.post("/invoices", status_code=201)
def create_invoice(
    data: InvoiceInput,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    total = data.subtotal + data.tax

    row = FinanceInvoice(
        center_id=account.center_id,
        invoice_no="CL-" + datetime.now().strftime("%Y%m") + "-" + uuid.uuid4().hex[:8].upper(),
        billing_month=data.billing_month,
        customer_name=data.customer_name,
        description=data.description,
        subtotal=data.subtotal,
        tax=data.tax,
        total=total,
        status="issued",
        due_date=data.due_date
    )

    db.add(row)
    db.commit()
    db.refresh(row)

    return {"success": True, "invoice": invoice_dict(row)}


@router.get("/invoices/{invoice_id}")
def invoice_detail(
    invoice_id: int,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    row = db.query(FinanceInvoice).filter_by(
        id=invoice_id,
        center_id=account.center_id
    ).first()

    if not row:
        raise HTTPException(404, "청구서를 찾을 수 없습니다.")

    payments = db.query(FinancePayment).filter_by(
        invoice_id=row.id,
        center_id=account.center_id
    ).all()

    return {
        **invoice_dict(row),
        "payments": [{
            "id": p.id,
            "amount": money(p.amount),
            "status": p.status,
            "method": p.payment_method,
            "paid_at": p.paid_at.isoformat()
        } for p in payments]
    }


# ------------------------------
# PAYMENT DEMO RECORDS
# ------------------------------

@router.post("/invoices/{invoice_id}/payments", status_code=201)
def record_payment(
    invoice_id: int,
    data: PaymentInput,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    invoice = db.query(FinanceInvoice).filter_by(
        id=invoice_id,
        center_id=account.center_id
    ).first()

    if not invoice:
        raise HTTPException(404, "청구서를 찾을 수 없습니다.")

    if invoice.status in ["cancelled", "refunded"]:
        raise HTTPException(409, "취소 또는 환불된 청구서입니다.")

    payments = db.query(FinancePayment).filter_by(
        invoice_id=invoice_id,
        center_id=account.center_id
    ).all()

    received = sum(
        (p.amount for p in payments if p.status == "demo_recorded"),
        Decimal("0")
    )

    remaining = Decimal(str(invoice.total)) - received

    if data.amount > remaining:
        raise HTTPException(400, "청구 잔액을 초과하는 금액입니다.")

    row = FinancePayment(
        center_id=account.center_id,
        invoice_id=invoice_id,
        amount=data.amount,
        payment_method=data.payment_method,
        transaction_reference=data.transaction_reference,
        status="demo_recorded"
    )

    db.add(row)
    db.flush()

    new_received = received + data.amount

    if new_received >= Decimal(str(invoice.total)):
        invoice.status = "paid"
    else:
        invoice.status = "partially_paid"

    db.commit()

    return {
        "success": True,
        "payment_id": row.id,
        "record_status": "demo_recorded",
        "received_amount": float(new_received),
        "remaining_amount": float(remaining - data.amount),
        "real_payment_processed": False
    }


# ------------------------------
# EXPENSES
# ------------------------------

@router.get("/expenses")
def expenses(
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    rows = db.query(FinanceExpense).filter_by(
        center_id=account.center_id
    ).order_by(FinanceExpense.expense_date.desc()).all()

    return [{
        "id": x.id,
        "category": x.category,
        "description": x.description,
        "amount": money(x.amount),
        "expense_date": x.expense_date.isoformat(),
        "status": x.status
    } for x in rows]


@router.post("/expenses", status_code=201)
def create_expense(
    data: ExpenseInput,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    row = FinanceExpense(
        center_id=account.center_id,
        category=data.category,
        description=data.description,
        amount=data.amount,
        expense_date=data.expense_date or datetime.utcnow()
    )

    db.add(row)
    db.commit()

    return {"success": True, "expense_id": row.id}


# ------------------------------
# NURSE SETTLEMENTS
# ------------------------------

@router.get("/settlements")
def settlements(
    billing_month: str | None = None,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    query = db.query(NurseSettlement).filter_by(
        center_id=account.center_id
    )

    if billing_month:
        query = query.filter_by(billing_month=billing_month)

    rows = query.order_by(NurseSettlement.created_at.desc()).all()

    return [{
        "id": x.id,
        "nurse_id": x.nurse_id,
        "billing_month": x.billing_month,
        "visit_count": x.visit_count,
        "base_amount": money(x.base_amount),
        "adjustment_amount": money(x.adjustment_amount),
        "total_amount": money(x.total_amount),
        "status": x.status,
        "memo": x.memo
    } for x in rows]


@router.post("/settlements", status_code=201)
def create_settlement(
    data: SettlementInput,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    from app.services.carelink_store import NurseRecord

    nurse = db.query(NurseRecord).filter_by(
        id=data.nurse_id,
        center_id=account.center_id
    ).first()

    if not nurse:
        raise HTTPException(404, "간호사를 찾을 수 없습니다.")

    existing = db.query(NurseSettlement).filter_by(
        center_id=account.center_id,
        nurse_id=data.nurse_id,
        billing_month=data.billing_month
    ).first()

    if existing:
        raise HTTPException(409, "해당 월 정산 자료가 이미 존재합니다.")

    total = data.base_amount + data.adjustment_amount

    if total < 0:
        raise HTTPException(400, "정산 금액은 음수가 될 수 없습니다.")

    row = NurseSettlement(
        center_id=account.center_id,
        nurse_id=data.nurse_id,
        billing_month=data.billing_month,
        visit_count=data.visit_count,
        base_amount=data.base_amount,
        adjustment_amount=data.adjustment_amount,
        total_amount=total,
        memo=data.memo
    )

    db.add(row)
    db.commit()

    return {"success": True, "settlement_id": row.id}


@router.patch("/settlements/{settlement_id}/approve")
def approve_settlement(
    settlement_id: int,
    account=Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db)
):
    row = db.query(NurseSettlement).filter_by(
        id=settlement_id,
        center_id=account.center_id
    ).first()

    if not row:
        raise HTTPException(404, "정산 자료를 찾을 수 없습니다.")

    if row.status != "pending":
        raise HTTPException(409, "대기 중인 정산만 승인할 수 있습니다.")

    row.status = "approved"
    db.commit()

    return {"success": True, "status": row.status}


# ------------------------------
# FINANCIAL DASHBOARD
# ------------------------------

@router.get("/dashboard")
def finance_dashboard(
    billing_month: str | None = None,
    account=Depends(require_roles("owner", "admin", "manager")),
    db: Session = Depends(get_db)
):
    center = account.center_id

    invoices = db.query(FinanceInvoice).filter_by(
        center_id=center
    ).all()

    payments = db.query(FinancePayment).filter_by(
        center_id=center,
        status="demo_recorded"
    ).all()

    expenses = db.query(FinanceExpense).filter_by(
        center_id=center
    ).all()

    settlements = db.query(NurseSettlement).filter_by(
        center_id=center
    ).all()

    if billing_month:
        invoices = [x for x in invoices if x.billing_month == billing_month]
        payments = [x for x in payments if x.paid_at.strftime("%Y-%m") == billing_month]
        expenses = [x for x in expenses if x.expense_date.strftime("%Y-%m") == billing_month]
        settlements = [x for x in settlements if x.billing_month == billing_month]

    issued = sum((x.total for x in invoices), Decimal("0"))
    received = sum((x.amount for x in payments), Decimal("0"))
    expense_total = sum((x.amount for x in expenses), Decimal("0"))
    nurse_total = sum(
        (x.total_amount for x in settlements if x.status == "approved"),
        Decimal("0")
    )

    return {
        "billing_month": billing_month or "all",
        "invoice_total": money(issued),
        "recorded_receipts": money(received),
        "outstanding_balance": money(max(Decimal("0"), issued - received)),
        "operating_expenses": money(expense_total),
        "approved_nurse_settlements": money(nurse_total),
        "operating_balance": money(received - expense_total - nurse_total),
        "invoice_count": len(invoices),
        "payment_record_count": len(payments),
        "expense_count": len(expenses),
        "settlement_count": len(settlements),
        "currency": "KRW",
        "demo_accounting": True
    }


# ------------------------------
# CSV EXPORT
# ------------------------------

@router.get("/export")
def finance_export(
    account=Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db)
):
    rows = db.query(FinanceInvoice).filter_by(
        center_id=account.center_id
    ).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Invoice", "Month", "Customer",
        "Subtotal", "Tax", "Total", "Status"
    ])

    for x in rows:
        writer.writerow([
            x.invoice_no, x.billing_month, x.customer_name,
            x.subtotal, x.tax, x.total, x.status
        ])

    return StreamingResponse(
        iter(["\ufeff" + output.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": "attachment; filename=carelink_finance.csv"
        }
    )
