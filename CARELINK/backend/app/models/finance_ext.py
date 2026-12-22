from sqlalchemy import Column, Integer, String, DateTime, Text, Numeric
from datetime import datetime
from app.services.carelink_store import Base


class FinanceInvoice(Base):
    __tablename__ = "carelink_finance_invoices"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    invoice_no = Column(String(60), nullable=False, unique=True)
    billing_month = Column(String(7), nullable=False)
    customer_name = Column(String(150), nullable=False)
    description = Column(Text)
    subtotal = Column(Numeric(14, 2), default=0)
    tax = Column(Numeric(14, 2), default=0)
    total = Column(Numeric(14, 2), default=0)
    status = Column(String(30), default="draft")
    due_date = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)


class FinancePayment(Base):
    __tablename__ = "carelink_finance_payments"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    invoice_id = Column(Integer, nullable=False, index=True)
    amount = Column(Numeric(14, 2), nullable=False)
    payment_method = Column(String(40), default="manual")
    transaction_reference = Column(String(150))
    status = Column(String(30), default="demo_recorded")
    paid_at = Column(DateTime, default=datetime.utcnow)


class FinanceExpense(Base):
    __tablename__ = "carelink_finance_expenses"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    category = Column(String(80), nullable=False)
    description = Column(String(300), nullable=False)
    amount = Column(Numeric(14, 2), nullable=False)
    expense_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="recorded")


class NurseSettlement(Base):
    __tablename__ = "carelink_nurse_settlements"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    nurse_id = Column(Integer, nullable=False, index=True)
    billing_month = Column(String(7), nullable=False)
    visit_count = Column(Integer, default=0)
    base_amount = Column(Numeric(14, 2), default=0)
    adjustment_amount = Column(Numeric(14, 2), default=0)
    total_amount = Column(Numeric(14, 2), default=0)
    status = Column(String(30), default="pending")
    memo = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
