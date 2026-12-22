from pydantic import BaseModel, ConfigDict
from typing import Optional

class PatientCreate(BaseModel):
    name: str
    age: Optional[int] = None
    birth_year: Optional[int] = None
    gender: Optional[str] = None
    long_term_care_grade: Optional[str] = None
    address: Optional[str] = None
    care_specialty: Optional[str] = None
    status: str = "new"
    guardian_name: Optional[str] = None
    guardian_phone: Optional[str] = None
    guardian_relationship: Optional[str] = None

class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    long_term_care_grade: Optional[str] = None
    address: Optional[str] = None
    care_specialty: Optional[str] = None
    status: Optional[str] = None

class PatientResponse(BaseModel):
    id: int
    center_id: int
    name: str
    age: Optional[int]
    gender: Optional[str]
    long_term_care_grade: Optional[str]
    address: Optional[str]
    care_specialty: Optional[str]
    status: str

    model_config = ConfigDict(from_attributes=True)
