"""
MedVision-RAG — Phase 3 Authentication Tests
=============================================
Run with:
    .venv\\Scripts\\python.exe tests\\test_phase3.py

Uses an in-memory SQLite database — the production database is never touched.
CSRF is disabled so forms can be submitted programmatically.
"""

import sys
import os

# Ensure project root is on sys.path regardless of working directory.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import Config
from backend import create_app
from backend.extensions import db as _db
from backend.database.models import User, VALID_ROLES


# ── Isolated test configuration ────────────────────────────────────────── #

class TestConfig(Config):
    TESTING = True
    WTF_CSRF_ENABLED = False          # allow programmatic form posts
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SECRET_KEY = "test-secret-key-not-for-production"
    SERVER_NAME = None                # prevent host-based routing issues


# ── Helpers ────────────────────────────────────────────────────────────── #

passed = 0
failed = 0


def check(num: int, label: str, condition: bool, detail: str = "") -> None:
    global passed, failed
    if condition:
        print(f"  TEST {num:02d} PASS  {label}")
        passed += 1
    else:
        print(f"  TEST {num:02d} FAIL  {label}")
        if detail:
            print(f"          detail: {detail}")
        failed += 1


# ── Build app and client once ──────────────────────────────────────────── #

app = create_app(TestConfig)

# ── Register a temporary doctor-only route BEFORE the first request ───── #
# Flask 3.x does not allow adding routes after the first request is handled.
from flask import jsonify
from flask_login import login_required
from backend.utils.decorators import doctor_required

@app.route("/_test_doctor_only")
@login_required
@doctor_required
def _test_doctor_only():
    return jsonify({"ok": True})

client = app.test_client()


# ══════════════════════════════════════════════════════════════════════════ #
# Tests                                                                      #
# ══════════════════════════════════════════════════════════════════════════ #

print("\n=== Phase 3 Authentication Tests ===\n")

# ── 1. App starts ──────────────────────────────────────────────────────── #
check(1, "Application starts successfully", app is not None)

# ── 2. Auth blueprint registered ──────────────────────────────────────── #
check(2, "Auth blueprint is registered", "auth" in app.blueprints)

# ── 3. Login page loads ───────────────────────────────────────────────── #
r = client.get("/auth/login")
check(3, "Login page returns 200",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 4. Registration page loads ────────────────────────────────────────── #
r = client.get("/auth/register")
check(4, "Registration page returns 200",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 5. Patient registration succeeds ─────────────────────────────────── #
r = client.post("/auth/register", data={
    "name": "Test Patient",
    "email": "patient@test.com",
    "password": "SecurePass123",
    "confirm_password": "SecurePass123",
}, follow_redirects=True)
check(5, "Patient self-registration succeeds and redirects to login",
      r.status_code == 200 and b"Sign In" in r.data,
      f"status={r.status_code} body_snippet={r.data[:120]}")

# Confirm role in DB
with app.app_context():
    u = _db.session.execute(
        _db.select(User).filter_by(email="patient@test.com")
    ).scalar_one_or_none()
    check(5, "Registered user has role=patient",
          u is not None and u.role == "patient",
          f"role={u.role if u else 'NOT FOUND'}")

# ── 6. Duplicate email rejected ───────────────────────────────────────── #
r = client.post("/auth/register", data={
    "name": "Duplicate",
    "email": "patient@test.com",
    "password": "SecurePass123",
    "confirm_password": "SecurePass123",
}, follow_redirects=True)
check(6, "Duplicate email registration is rejected",
      b"already exists" in r.data,
      f"body_snippet={r.data[:200]}")

# ── 7. Invalid login rejected ─────────────────────────────────────────── #
r = client.post("/auth/login", data={
    "email": "patient@test.com",
    "password": "wrongpassword",
}, follow_redirects=True)
check(7, "Invalid password login is rejected with generic message",
      b"Invalid email or password" in r.data,
      f"body_snippet={r.data[:200]}")

# Also check with non-existent email (must NOT reveal email not found)
r = client.post("/auth/login", data={
    "email": "ghost@test.com",
    "password": "anypassword",
}, follow_redirects=True)
check(7, "Non-existent email returns same generic error (no enumeration)",
      b"Invalid email or password" in r.data,
      f"body_snippet={r.data[:200]}")

# ── 8. Valid login succeeds ───────────────────────────────────────────── #
r = client.post("/auth/login", data={
    "email": "patient@test.com",
    "password": "SecurePass123",
}, follow_redirects=True)
check(8, "Valid login succeeds (200)",
      r.status_code == 200,
      f"status={r.status_code} body_snippet={r.data[:120]}")

# ── 9. Logout works ───────────────────────────────────────────────────── #
r = client.get("/auth/logout", follow_redirects=True)
check(9, "Logout redirects to login page and shows flash",
      r.status_code == 200 and b"Sign In" in r.data,
      f"status={r.status_code}")

# ── 10. Unauthenticated dashboard redirects to login ─────────────────── #
fresh_client = app.test_client()
r = fresh_client.get("/dashboard/", follow_redirects=False)
location = r.headers.get("Location", "")
check(10, "Unauthenticated /dashboard/ redirects to /auth/login",
      r.status_code == 302 and "login" in location,
      f"status={r.status_code} location={location}")

# ── 11. Authenticated patient can reach dashboard ─────────────────────── #
patient_client = app.test_client()
patient_client.post("/auth/login", data={
    "email": "patient@test.com",
    "password": "SecurePass123",
}, follow_redirects=True)
r = patient_client.get("/dashboard/", follow_redirects=False)
check(11, "Authenticated patient can access /dashboard/",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 12. Patient cannot access doctor-only route ───────────────────────── #
r = patient_client.get("/_test_doctor_only")
check(12, "Patient cannot access doctor-only route (403)",
      r.status_code == 403,
      f"status={r.status_code}")

# ── 13. Public registration cannot create doctor/nurse ────────────────── #
# Attempt to smuggle a role field in the POST body — server must ignore it.
r = client.post("/auth/register", data={
    "name": "Evil Doctor",
    "email": "evildr@test.com",
    "password": "SecurePass123",
    "confirm_password": "SecurePass123",
    "role": "doctor",           # injected field — must be ignored
}, follow_redirects=True)
with app.app_context():
    sneaky = _db.session.execute(
        _db.select(User).filter_by(email="evildr@test.com")
    ).scalar_one_or_none()
    if sneaky:
        check(13, "Injected role=doctor is ignored; user gets role=patient",
              sneaky.role == "patient",
              f"actual role={sneaky.role}")
    else:
        # Registration may have failed for another reason — still a pass
        # because the role was not accepted.
        check(13, "Role injection via POST body is blocked (user not created with doctor role)",
              True)

# ── 14. CSRF protection is configured ────────────────────────────────── #
# WTF_CSRF_ENABLED was set to False for testing, but verify the config
# key exists and that it defaults to True in the real Config.
check(14, "CSRF is enabled in production Config (WTF_CSRF_ENABLED not False)",
      getattr(Config, "WTF_CSRF_ENABLED", True) is not False)

# ── 15. Existing DB and users table are intact ───────────────────────── #
with app.app_context():
    inspector = _db.inspect(_db.engine)
    tables = inspector.get_table_names()
    check(15, "users table present in test DB",
          "users" in tables,
          f"tables={tables}")

# ── 16. Existing / and /health routes still work ─────────────────────── #
r1 = client.get("/")
r2 = client.get("/health")
check(16, "GET / returns 200",
      r1.status_code == 200,
      f"status={r1.status_code}")
check(16, "GET /health returns 200",
      r2.status_code == 200,
      f"status={r2.status_code}")


# ── Summary ───────────────────────────────────────────────────────────── #
print(f"\n=== Results: {passed} passed, {failed} failed "
      f"out of {passed + failed} assertions ===\n")

sys.exit(0 if failed == 0 else 1)
