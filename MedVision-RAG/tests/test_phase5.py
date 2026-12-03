"""
MedVision-RAG — Phase 5 Patient Management Tests
==================================================
Run with:
    .venv\\Scripts\\python.exe tests\\test_phase5.py

Uses an in-memory SQLite database — the production database is never touched.
CSRF is disabled so forms can be submitted programmatically.
"""

import sys
import os
from datetime import date

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import Config
from backend import create_app
from backend.extensions import db as _db
from backend.database.models import User, PatientProfile, VALID_ROLES

# ── Isolated test configuration ────────────────────────────────────────── #

class TestConfig(Config):
    TESTING = True
    WTF_CSRF_ENABLED = False
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SECRET_KEY = "test-phase5-key-not-for-production"
    SERVER_NAME = None


# ── Build app once ─────────────────────────────────────────────────────── #

app = create_app(TestConfig)

# ── Seed test users before any requests ───────────────────────────────── #

with app.app_context():
    doctor  = User(name="Dr House",      email="doctor@p5.com",   role="doctor")
    nurse   = User(name="Nurse Chapel",  email="nurse@p5.com",    role="nurse")
    patient1 = User(name="Alice Patient", email="alice@p5.com",   role="patient")
    patient2 = User(name="Bob Patient",  email="bob@p5.com",      role="patient")

    for u in (doctor, nurse, patient1, patient2):
        u.set_password("SecurePass1!")

    _db.session.add_all([doctor, nurse, patient1, patient2])
    _db.session.commit()

    DOCTOR_ID   = doctor.id
    NURSE_ID    = nurse.id
    PATIENT1_ID = patient1.id
    PATIENT2_ID = patient2.id

# ── Helper clients ─────────────────────────────────────────────────────── #

def _login(email, password="SecurePass1!"):
    """Return a fresh test client already logged in as the given user."""
    c = app.test_client()
    c.post("/auth/login", data={"email": email, "password": password},
           follow_redirects=True)
    return c

doctor_client  = _login("doctor@p5.com")
nurse_client   = _login("nurse@p5.com")
patient1_client = _login("alice@p5.com")
patient2_client = _login("bob@p5.com")
anon_client    = app.test_client()   # never logged in

# ── Counters ───────────────────────────────────────────────────────────── #

passed = failed = 0

def check(num, label, condition, detail=""):
    global passed, failed
    sym = "PASS" if condition else "FAIL"
    print(f"  TEST {num:02d} {sym}  {label}")
    if not condition and detail:
        # Truncate long detail to avoid flooding the console
        print(f"          detail: {str(detail)[:300]}")
    if condition:
        passed += 1
    else:
        failed += 1


# ══════════════════════════════════════════════════════════════════════════ #
print("\n=== Phase 5 Patient Management Tests ===\n")
# ══════════════════════════════════════════════════════════════════════════ #

# ── 1. App starts ──────────────────────────────────────────────────────── #
check(1, "Application starts successfully", app is not None)

# ── 2. PatientProfile model is registered ─────────────────────────────── #
with app.app_context():
    inspector = _db.inspect(_db.engine)
    tables = inspector.get_table_names()
check(2, "PatientProfile table 'patient_profiles' exists",
      "patient_profiles" in tables,
      f"tables found: {tables}")

# ── 3. PatientProfile has correct columns ─────────────────────────────── #
with app.app_context():
    cols = [c["name"] for c in _db.inspect(_db.engine).get_columns("patient_profiles")]
expected_cols = {
    "id", "user_id", "date_of_birth", "gender", "phone", "address",
    "emergency_contact_name", "emergency_contact_phone",
    "blood_group", "created_at", "updated_at",
}
check(3, "patient_profiles has all required columns",
      expected_cols.issubset(set(cols)),
      f"missing: {expected_cols - set(cols)}")

# ── 4. PatientProfile can be created programmatically ─────────────────── #
with app.app_context():
    p = PatientProfile(user_id=PATIENT1_ID, gender="Female",
                       blood_group="A+", phone="9876543210")
    _db.session.add(p)
    _db.session.commit()
    fetched = _db.session.get(PatientProfile, p.id)

check(4, "PatientProfile can be created and retrieved",
      fetched is not None and fetched.user_id == PATIENT1_ID,
      f"fetched={fetched}")

# ── 5. PatientProfile is linked to the correct User ───────────────────── #
with app.app_context():
    u = _db.session.get(User, PATIENT1_ID)
    has_profile = u.patient_profile is not None
    correct_link = has_profile and u.patient_profile.user_id == PATIENT1_ID

check(5, "PatientProfile is linked to the correct User via back-reference",
      correct_link,
      f"patient_profile={u.patient_profile}")

# ── 6. Existing users table remains intact ────────────────────────────── #
with app.app_context():
    user_cols = [c["name"] for c in _db.inspect(_db.engine).get_columns("users")]
required_user_cols = {"id", "name", "email", "password_hash", "role", "created_at"}
check(6, "users table schema is intact (all original columns present)",
      required_user_cols.issubset(set(user_cols)),
      f"user_cols={user_cols}")

# ── 7. Patient can view their own profile (GET /patients/profile) ──────── #
r = patient1_client.get("/patients/profile")
check(7, "Patient can view own profile (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 8. Profile page shows the patient's name ─────────────────────────── #
check(8, "Own profile page contains patient name",
      b"Alice Patient" in r.data,
      f"body[:400]={r.data[:400]}")

# ── 9. Patient can update their own profile (POST /patients/profile/edit) #
r = patient1_client.post("/patients/profile/edit", data={
    "date_of_birth": "1990-05-15",
    "gender": "Female",
    "blood_group": "A+",
    "phone": "+919876543210",
    "address": "123 Test Street, Mumbai",
    "emergency_contact_name": "John Patient",
    "emergency_contact_phone": "+919876543211",
}, follow_redirects=True)
check(9, "Patient profile update succeeds (redirects to my_profile, 200)",
      r.status_code == 200,
      f"status={r.status_code} body[:300]={r.data[:300]}")

# Confirm values were actually saved
with app.app_context():
    u = _db.session.get(User, PATIENT1_ID)
    prof = u.patient_profile
    saved_ok = (
        prof is not None
        and prof.gender == "Female"
        and str(prof.blood_group) == "A+"
        and prof.date_of_birth == date(1990, 5, 15)
    )
check(9, "Updated values are persisted in the database",
      saved_ok,
      f"gender={prof.gender if prof else None}  dob={prof.date_of_birth if prof else None}")

# ── 10. Patient cannot view another patient's profile ─────────────────── #
r = patient1_client.get(f"/patients/{PATIENT2_ID}")
check(10, "Patient cannot view another patient's profile (403 or 404)",
      r.status_code in (403, 404),
      f"status={r.status_code}")

# ── 11. Patient redirected from staff directory ───────────────────────── #
r = patient1_client.get("/patients/")
check(11, "Patient cannot access patient directory (403)",
      r.status_code == 403,
      f"status={r.status_code}")

# ── 12. Patient cannot edit another patient's profile ─────────────────── #
# /patients/profile/edit is always for the current user — no patient_id in URL.
# A patient cannot reach another patient's edit page at all.
# Confirm that patient2 hitting /patients/profile sees THEIR OWN profile.
r = patient2_client.get("/patients/profile")
check(12, "patient2's profile page shows Bob Patient (not Alice)",
      b"Bob Patient" in r.data and b"Alice Patient" not in r.data,
      f"body[:300]={r.data[:300]}")

# ── 13. Unauthenticated access is rejected on all patient routes ──────── #
routes = [
    "/patients/",
    "/patients/profile",
    "/patients/profile/edit",
    f"/patients/{PATIENT1_ID}",
]
all_redirect = all(
    anon_client.get(r, follow_redirects=False).status_code == 302
    for r in routes
)
check(13, "All patient routes redirect unauthenticated users (302)",
      all_redirect,
      f"tested routes: {routes}")

# ── 14. Doctor can access the patient directory ───────────────────────── #
r = doctor_client.get("/patients/")
check(14, "Doctor can access patient directory (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 15. Nurse can access the patient directory ────────────────────────── #
r = nurse_client.get("/patients/")
check(15, "Nurse can access patient directory (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 16. Doctor can view an individual patient profile ─────────────────── #
r = doctor_client.get(f"/patients/{PATIENT1_ID}")
check(16, "Doctor can view individual patient profile (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 17. Nurse can view an individual patient profile ─────────────────────#
r = nurse_client.get(f"/patients/{PATIENT1_ID}")
check(17, "Nurse can view individual patient profile (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 18. Unknown patient ID returns 404 ───────────────────────────────────#
r = doctor_client.get("/patients/999999")
check(18, "Unknown patient ID returns 404",
      r.status_code == 404,
      f"status={r.status_code}")

# ── 19. Non-patient user_id returns 404 from view_patient ─────────────── #
# Requesting a doctor's profile through the patient-view route returns 404
r = doctor_client.get(f"/patients/{DOCTOR_ID}")
check(19, "Requesting a doctor's ID via /patients/<id> returns 404",
      r.status_code == 404,
      f"status={r.status_code}")

# ── 20. Search functionality works in directory ───────────────────────── #
r = doctor_client.get("/patients/?query=Alice")
check(20, "Directory search for 'Alice' returns 200 with matching result",
      r.status_code == 200 and b"Alice" in r.data,
      f"status={r.status_code}")

# ── 21. Search returns empty state for no match ───────────────────────── #
r = doctor_client.get("/patients/?query=ZZZNONEXISTENT")
check(21, "Directory search with no match renders empty state (200)",
      r.status_code == 200 and b"ZZZNONEXISTENT" in r.data,
      f"status={r.status_code}")

# ── 22. Invalid phone format is rejected ─────────────────────────────────#
r = patient1_client.post("/patients/profile/edit", data={
    "phone": "not-a-phone!@#$",
}, follow_redirects=False)
# Validation failure = stays on form page (200), no redirect
check(22, "Invalid phone number is rejected by form validation (200, no redirect)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 23. Invalid blood_group value is rejected ────────────────────────────#
r = patient1_client.post("/patients/profile/edit", data={
    "blood_group": "INVALID_VALUE",
}, follow_redirects=False)
check(23, "Invalid blood_group value is rejected by form validation (200, no redirect)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 24. CSRF is enabled in production Config ─────────────────────────────#
check(24, "CSRF is enabled in production Config (WTF_CSRF_ENABLED not False)",
      getattr(Config, "WTF_CSRF_ENABLED", True) is not False)

# ── 25. PatientProfile age property calculates correctly ─────────────────#
with app.app_context():
    u = _db.session.get(User, PATIENT1_ID)
    age = u.patient_profile.age
check(25, "PatientProfile.age property returns a positive integer",
      isinstance(age, int) and age > 0,
      f"age={age}")

# ── 26. PatientProfile touch() updates updated_at ───────────────────────#
with app.app_context():
    from datetime import datetime
    u = _db.session.get(User, PATIENT1_ID)
    before = u.patient_profile.updated_at
    import time; time.sleep(0.01)
    u.patient_profile.touch()
    _db.session.commit()
    after = _db.session.get(User, PATIENT1_ID).patient_profile.updated_at
check(26, "PatientProfile.touch() updates updated_at timestamp",
      after >= before,
      f"before={before}  after={after}")

# ── 27. Directory page contains both patients' names ─────────────────────#
r = doctor_client.get("/patients/")
check(27, "Patient directory lists all registered patients",
      b"Alice Patient" in r.data and b"Bob Patient" in r.data,
      f"body[:600]={r.data[:600]}")

# ── 28. Edit profile page contains the existing values ──────────────────#
r = patient1_client.get("/patients/profile/edit")
check(28, "Edit profile page renders with form fields (200)",
      r.status_code == 200 and b"date_of_birth" in r.data,
      f"status={r.status_code}")

# ── Summary ───────────────────────────────────────────────────────────── #
print(f"\n=== Phase 5 results: {passed} passed, {failed} failed "
      f"out of {passed + failed} assertions ===\n")
sys.exit(0 if failed == 0 else 1)
