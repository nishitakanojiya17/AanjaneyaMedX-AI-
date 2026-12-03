"""
MedVision-RAG — Database Models
=================================
SQLAlchemy ORM models backed by Flask-SQLAlchemy.

Models
------
User           — application user (doctor / nurse / patient).
PatientProfile — extended clinical profile for patient-role users,
                 linked 1-to-1 with User via foreign key.

Schema notes:
- The 'users' table already exists in instance/medvision.db.
  db.create_all() is a no-op for existing tables, so this file can grow
  safely without manual migrations during early development.
- Role is validated before the User object is persisted.
- PatientProfile fields that are clinically optional are nullable=True.
- Name, email, password, and role are NOT duplicated here — they live on User.
"""

import logging
from datetime import datetime
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash

from backend.extensions import db

logger = logging.getLogger(__name__)

# ── Role constants ─────────────────────────────────────────────────────── #
ROLE_DOCTOR = "doctor"
ROLE_NURSE = "nurse"
ROLE_PATIENT = "patient"
VALID_ROLES = frozenset({ROLE_DOCTOR, ROLE_NURSE, ROLE_PATIENT})

# Valid blood group values — stored as plain string, validated here.
VALID_BLOOD_GROUPS = frozenset({
    "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"
})

# Valid gender values.
VALID_GENDERS = frozenset({"Male", "Female", "Other", "Prefer not to say"})


# ══════════════════════════════════════════════════════════════════════════ #
# User                                                                       #
# ══════════════════════════════════════════════════════════════════════════ #

class User(UserMixin, db.Model):
    """
    Application user.

    Roles
    -----
    patient  — self-registered; has an optional PatientProfile.
    doctor   — created by admin; can view the patient directory.
    nurse    — created by admin; can view the patient directory.
    """

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    role = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    # One-to-one back-reference: user.patient_profile
    patient_profile = db.relationship(
        "PatientProfile",
        back_populates="user",
        uselist=False,          # one-to-one
        cascade="all, delete-orphan",
        lazy="select",
    )

    # ------------------------------------------------------------------ #
    # Initialiser                                                          #
    # ------------------------------------------------------------------ #

    def __init__(self, name: str, email: str, role: str, **kwargs):
        if role not in VALID_ROLES:
            raise ValueError(
                f"Invalid role '{role}'. Must be one of: {sorted(VALID_ROLES)}"
            )
        super().__init__(name=name, email=email, role=role, **kwargs)

    # ------------------------------------------------------------------ #
    # Password helpers                                                     #
    # ------------------------------------------------------------------ #

    def set_password(self, password: str) -> None:
        """Hash and store the password.  Plain text is never stored."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    # ------------------------------------------------------------------ #
    # Role helpers                                                         #
    # ------------------------------------------------------------------ #

    @property
    def is_doctor(self) -> bool:
        return self.role == ROLE_DOCTOR

    @property
    def is_nurse(self) -> bool:
        return self.role == ROLE_NURSE

    @property
    def is_patient(self) -> bool:
        return self.role == ROLE_PATIENT

    @property
    def is_staff(self) -> bool:
        """True for both doctors and nurses."""
        return self.role in {ROLE_DOCTOR, ROLE_NURSE}

    def __repr__(self) -> str:
        return f"<User id={self.id} role={self.role} email={self.email}>"


# ══════════════════════════════════════════════════════════════════════════ #
# PatientProfile                                                             #
# ══════════════════════════════════════════════════════════════════════════ #

class PatientProfile(db.Model):
    """
    Extended clinical profile for patient-role users.

    Design decisions:
    - Linked 1-to-1 with User via user_id foreign key.
    - All fields except user_id are nullable — a profile row is created
      at registration with just the user_id; the patient fills in the
      rest later via the profile-update form.
    - Name, email, and role are NOT here — they belong to User.
    - Blood group and emergency contact are optional and nullable.
    - Phone and address are stored but never logged.
    """

    __tablename__ = "patient_profiles"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
    )

    # Optional demographics
    date_of_birth = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(30), nullable=True)

    # Contact — stored nullable; never logged
    phone = db.Column(db.String(20), nullable=True)
    address = db.Column(db.String(300), nullable=True)

    # Emergency contact — both nullable
    emergency_contact_name = db.Column(db.String(100), nullable=True)
    emergency_contact_phone = db.Column(db.String(20), nullable=True)

    # Optional clinical metadata
    blood_group = db.Column(db.String(10), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )

    # Relationship back to User
    user = db.relationship("User", back_populates="patient_profile")

    # ------------------------------------------------------------------ #
    # Helpers                                                              #
    # ------------------------------------------------------------------ #

    @property
    def age(self) -> int | None:
        """Calculate age from date_of_birth.  Returns None if not set."""
        if not self.date_of_birth:
            return None
        today = datetime.utcnow().date()
        dob = self.date_of_birth
        return (
            today.year - dob.year
            - ((today.month, today.day) < (dob.month, dob.day))
        )

    @property
    def display_blood_group(self) -> str:
        return self.blood_group or "Not recorded"

    def touch(self) -> None:
        """Manually set updated_at (needed for SQLite which ignores onupdate)."""
        self.updated_at = datetime.utcnow()

    def __repr__(self) -> str:
        return f"<PatientProfile user_id={self.user_id}>"
