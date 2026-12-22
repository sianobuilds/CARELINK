from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models import Patient, Guardian, AuditLog
from app.schemas.patient import PatientCreate, PatientUpdate

router = APIRouter(prefix="/api/v1/patients", tags=["Patients"])

# 데모용 기본 센터. 정식 인증 연결 후 토큰에서 센터 ID를 가져오도록 교체.
DEFAULT_CENTER_ID = 1

@router.get("")
def list_patients(
    q: str = Query(default=""),
    status: str = Query(default=""),
    db: Session = Depends(get_db)
):
    query = db.query(Patient).filter(
        Patient.center_id == DEFAULT_CENTER_ID
    )

    if q:
        query = query.filter(or_(
            Patient.name.ilike(f"%{q}%"),
            Patient.address.ilike(f"%{q}%"),
            Patient.care_specialty.ilike(f"%{q}%")
        ))

    if status:
        query = query.filter(Patient.status == status)

    records = query.order_by(Patient.created_at.desc()).all()

    result = []
    for p in records:
        guardian = db.query(Guardian).filter(
            Guardian.patient_id == p.id
        ).first()

        result.append({
            "id": p.id,
            "center_id": p.center_id,
            "name": p.name,
            "age": p.age,
            "gender": p.gender,
            "long_term_care_grade": p.long_term_care_grade,
            "address": p.address,
            "care_specialty": p.care_specialty,
            "status": p.status,
            "guardian_name": guardian.name if guardian else None,
            "guardian_phone": guardian.phone if guardian else None
        })

    return {"items": result, "total": len(result)}

@router.post("", status_code=201)
def create_patient(data: PatientCreate, db: Session = Depends(get_db)):
    patient = Patient(
        center_id=DEFAULT_CENTER_ID,
        name=data.name,
        age=data.age,
        birth_year=data.birth_year,
        gender=data.gender,
        long_term_care_grade=data.long_term_care_grade,
        address=data.address,
        care_specialty=data.care_specialty,
        status=data.status
    )

    db.add(patient)
    db.flush()

    if data.guardian_name and data.guardian_phone:
        guardian = Guardian(
            center_id=DEFAULT_CENTER_ID,
            patient_id=patient.id,
            name=data.guardian_name,
            phone=data.guardian_phone,
            relationship=data.guardian_relationship or "보호자"
        )
        db.add(guardian)

    db.add(AuditLog(
        center_id=DEFAULT_CENTER_ID,
        action="CREATE",
        resource_type="PATIENT",
        resource_id=patient.id
    ))

    db.commit()
    db.refresh(patient)

    return {"message": "환자가 등록되었습니다.", "id": patient.id}

@router.get("/{patient_id}")
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.center_id == DEFAULT_CENTER_ID
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    guardian = db.query(Guardian).filter(
        Guardian.patient_id == patient.id
    ).first()

    return {
        "id": patient.id,
        "name": patient.name,
        "age": patient.age,
        "gender": patient.gender,
        "long_term_care_grade": patient.long_term_care_grade,
        "address": patient.address,
        "care_specialty": patient.care_specialty,
        "status": patient.status,
        "guardian_name": guardian.name if guardian else None,
        "guardian_phone": guardian.phone if guardian else None
    }

@router.patch("/{patient_id}")
def update_patient(
    patient_id: int,
    data: PatientUpdate,
    db: Session = Depends(get_db)
):
    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.center_id == DEFAULT_CENTER_ID
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(patient, key, value)

    db.add(AuditLog(
        center_id=DEFAULT_CENTER_ID,
        action="UPDATE",
        resource_type="PATIENT",
        resource_id=patient.id
    ))

    db.commit()
    return {"message": "환자 정보가 수정되었습니다."}

@router.delete("/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(
        Patient.id == patient_id,
        Patient.center_id == DEFAULT_CENTER_ID
    ).first()

    if not patient:
        raise HTTPException(404, "환자를 찾을 수 없습니다.")

    patient.status = "archived"

    db.add(AuditLog(
        center_id=DEFAULT_CENTER_ID,
        action="ARCHIVE",
        resource_type="PATIENT",
        resource_id=patient.id
    ))

    db.commit()
    return {"message": "환자 정보가 보관 처리되었습니다."}
