from app.services.carelink_store import (
    SessionLocal, initialize_database,
    PatientRecord, NurseRecord, VisitRecord
)
from datetime import datetime, timedelta

initialize_database()
db = SessionLocal()

try:
    if db.query(PatientRecord).count() == 0:
        patients = [
            PatientRecord(center_id=1,name="김정숙",age=82,care_level="1등급",specialty="재활 간호",area="광주 남구",status="서비스 중"),
            PatientRecord(center_id=1,name="박영희",age=76,care_level="2등급",specialty="만성질환 관리",area="광주 서구",status="매칭 대기"),
            PatientRecord(center_id=1,name="이순자",age=88,care_level="1등급",specialty="상처 간호",area="광주 북구",status="서비스 중"),
            PatientRecord(center_id=1,name="최명자",age=79,care_level="3등급",specialty="기본 건강관리",area="광주 남구",status="신규 신청"),
            PatientRecord(center_id=1,name="정동수",age=84,care_level="2등급",specialty="재활 간호",area="광주 광산구",status="서비스 중"),
        ]
        db.add_all(patients)
        db.flush()

    if db.query(NurseRecord).count() == 0:
        nurses = [
            NurseRecord(center_id=1,name="정수진",specialty="재활 간호",experience=12,area="광주 남구",availability="오전",workload=65,verified=True),
            NurseRecord(center_id=1,name="김현아",specialty="만성질환 관리",experience=9,area="광주 서구",availability="오후",workload=82,verified=True),
            NurseRecord(center_id=1,name="박은정",specialty="상처 간호",experience=15,area="광주 북구",availability="오전",workload=45,verified=True),
            NurseRecord(center_id=1,name="이수진",specialty="재활 간호",experience=7,area="광주 남구",availability="오전",workload=30,verified=False),
            NurseRecord(center_id=1,name="최미경",specialty="기본 건강관리",experience=11,area="광주 광산구",availability="오후",workload=90,verified=True),
        ]
        db.add_all(nurses)
        db.flush()

    if db.query(VisitRecord).count() == 0:
        patients = db.query(PatientRecord).filter_by(center_id=1).all()
        nurses = db.query(NurseRecord).filter_by(center_id=1).all()

        for i, (p, n, hour, status) in enumerate([
            (patients[0], nurses[0], 9, "completed"),
            (patients[1], nurses[1], 10, "in_progress"),
            (patients[2], nurses[2], 13, "scheduled"),
            (patients[4], nurses[0], 15, "scheduled"),
        ]):
            start = datetime.utcnow().replace(
                hour=hour, minute=0, second=0, microsecond=0
            )
            db.add(VisitRecord(
                center_id=1,
                patient_id=p.id,
                nurse_id=n.id,
                start_at=start,
                end_at=start + timedelta(minutes=60),
                status=status
            ))

    db.commit()
    print("CARELINK DEMO DATABASE READY")
    print("Patients:", db.query(PatientRecord).count())
    print("Nurses:", db.query(NurseRecord).count())
    print("Visits:", db.query(VisitRecord).count())

finally:
    db.close()
