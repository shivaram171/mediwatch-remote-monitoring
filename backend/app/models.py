

# # backend/app/models.py
# from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
# from sqlalchemy.orm import relationship
# from .db import Base
# from datetime import datetime
# import json


# class User(Base):
#     __tablename__ = "users"

#     id = Column(Integer, primary_key=True, index=True)
#     username = Column(String, unique=True, index=True, nullable=False)
#     full_name = Column(String, nullable=True)
#     role = Column(String, default="patient")  # 'doctor' or 'patient'
#     hashed_password = Column(String, nullable=False)
#     email = Column(String, unique=False, nullable=True)  # optional email
#     created_at = Column(DateTime, default=datetime.utcnow)

#     # relationships
#     # This is the *patient record* for this user (if role == patient)
#     patient = relationship(
#         "Patient",
#         uselist=False,
#         back_populates="user",
#         foreign_keys="Patient.user_id",   # 👈 disambiguate FK
#     )

#     # Optional: all patients assigned to this user as doctor
#     patients_assigned = relationship(
#         "Patient",
#         back_populates="doctor",
#         foreign_keys="Patient.assigned_doctor_id",  # 👈 doctor FK
#     )


# class Patient(Base):
#     __tablename__ = "patients"

#     id = Column(Integer, primary_key=True, index=True)
#     # This links to the "patient user" (the actual person)
#     user_id = Column(Integer, ForeignKey("users.id"), unique=True)
#     # This links to the doctor user (who monitors them)
#     assigned_doctor_id = Column(Integer, ForeignKey("users.id"), nullable=True)

#     # store emergency contacts as JSON string (list of up to 3 numbers)
#     emergency_contacts = Column(Text, default="[]", nullable=False)

#     # relationships
#     user = relationship(
#         "User",
#         back_populates="patient",
#         foreign_keys=[user_id],          # 👈 clarify this FK
#     )

#     doctor = relationship(
#         "User",
#         back_populates="patients_assigned",
#         foreign_keys=[assigned_doctor_id],  # 👈 clarify doctor FK
#     )

#     # convenience helpers
#     def get_contacts(self):
#         try:
#             return json.loads(self.emergency_contacts)
#         except Exception:
#             return []

#     def set_contacts(self, contacts):
#         self.emergency_contacts = json.dumps(contacts)


# class Reading(Base):
#     __tablename__ = "readings"

#     id = Column(Integer, primary_key=True, index=True)
#     patient_id = Column(Integer)  # FK by convention, not enforced
#     timestamp = Column(DateTime, default=datetime.utcnow)
#     heart_rate = Column(Float)
#     spo2 = Column(Float)
#     bp_sys = Column(Float)
#     bp_dia = Column(Float)
#     temperature = Column(Float)
#     hash = Column(String(128))


# class Alert(Base):
#     __tablename__ = "alerts"

#     id = Column(Integer, primary_key=True, index=True)
#     patient_id = Column(Integer)
#     timestamp = Column(DateTime, default=datetime.utcnow)
#     severity = Column(String)
#     message = Column(Text)
#     resolved = Column(Boolean, default=False)
# class DoctorNote(Base):
#     __tablename__ = "doctor_notes"

#     id = Column(Integer, primary_key=True)
#     patient_id = Column(Integer)
#     doctor_id = Column(Integer)
#     note = Column(Text)
#     created_at = Column(DateTime, default=datetime.utcnow)


# class AuditLog(Base):
#     __tablename__ = "audit_logs"

#     id = Column(Integer, primary_key=True)
#     user_id = Column(Integer)
#     action = Column(String)
#     details = Column(Text)
#     timestamp = Column(DateTime, default=datetime.utcnow)


# # extend Alert
# Alert.acknowledged = Column(Boolean, default=False)
# Alert.acknowledged_by = Column(Integer, nullable=True)
# Alert.acknowledged_at = Column(DateTime, nullable=True)
# Alert.escalated = Column(Boolean, default=False)


# # extend User
# User.theme = Column(String, default="dark")
from sqlalchemy import (
    Column, Integer, String, Float,
    DateTime, Boolean, ForeignKey, Text
)
from sqlalchemy.orm import relationship
from .db import Base
from datetime import datetime
import json


# ===================== USER =====================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=True)
    role = Column(String, default="patient")  # doctor / patient
    hashed_password = Column(String, nullable=False)
    email = Column(String, nullable=True)
    theme = Column(String, default="dark")
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship(
        "Patient",
        uselist=False,
        back_populates="user",
        foreign_keys="Patient.user_id",
    )

    patients_assigned = relationship(
        "Patient",
        back_populates="doctor",
        foreign_keys="Patient.assigned_doctor_id",
    )


# ===================== PATIENT =====================
class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    assigned_doctor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    emergency_contacts = Column(Text, default="[]", nullable=False)

    # ✅ LIVE LOCATION
    lat = Column(Float, nullable=True)
    lng = Column(Float, nullable=True)

    user = relationship(
        "User",
        back_populates="patient",
        foreign_keys=[user_id],
    )

    doctor = relationship(
        "User",
        back_populates="patients_assigned",
        foreign_keys=[assigned_doctor_id],
    )

    def get_contacts(self):
        try:
            return json.loads(self.emergency_contacts)
        except Exception:
            return []

    def set_contacts(self, contacts):
        self.emergency_contacts = json.dumps(contacts)


# ===================== READING =====================
class Reading(Base):
    __tablename__ = "readings"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)
    heart_rate = Column(Float)
    spo2 = Column(Float)
    bp_sys = Column(Float)
    bp_dia = Column(Float)
    temperature = Column(Float)
    hash = Column(String(128))


# ===================== ALERT =====================
class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)
    severity = Column(String)
    message = Column(Text)

    resolved = Column(Boolean, default=False)
    acknowledged = Column(Boolean, default=False)
    acknowledged_by = Column(Integer, nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)
    escalated = Column(Boolean, default=False)


# ===================== DOCTOR NOTES =====================
class DoctorNote(Base):
    __tablename__ = "doctor_notes"

    id = Column(Integer, primary_key=True)
    patient_id = Column(Integer)
    doctor_id = Column(Integer)
    note = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


# ===================== AUDIT LOG =====================
class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)
    action = Column(String)
    details = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
