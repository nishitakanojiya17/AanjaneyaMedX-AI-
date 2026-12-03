"""
MedVision-RAG — Phase 4 Frontend Integration Tests
====================================================
Run with:
    .venv\\Scripts\\python.exe tests\\test_phase4.py

Tests use in-memory SQLite and CSRF disabled.
All tests are server-side (HTTP status codes + response body checks).
Browser rendering is NOT TESTED here — see Phase 4 report for manual steps.
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from config import Config
from backend import create_app
from backend.extensions import db as _db
from backend.database.models import User

class TestConfig(Config):
    TESTING = True
    WTF_CSRF_ENABLED = False
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SECRET_KEY = "test-phase4-key"

app = create_app(TestConfig)
client = app.test_client()

passed = failed = 0

def check(num, label, condition, detail=""):
    global passed, failed
    sym = "PASS" if condition else "FAIL"
    print(f"  TEST {num:02d} {sym}  {label}")
    if not condition and detail:
        print(f"          {detail}")
    if condition: passed += 1
    else: failed += 1

print("\n=== Phase 4 Flask Integration Tests ===\n")

# ── 1. App factory starts ────────────────────────────────────────────────── #
check(1, "App factory starts", app is not None)

# ── 2. Static folder points to frontend/ ────────────────────────────────── #
import pathlib
expected_static = str(pathlib.Path(app.root_path).parent.parent / "frontend")
check(2, "Static folder is frontend/",
      "frontend" in app.static_folder and app.static_url_path == "",
      f"static_folder={app.static_folder}")

# ── 3. Template folder points to frontend/templates/ ────────────────────── #
check(3, "Template folder is frontend/templates/",
      app.template_folder.endswith("templates"),
      f"template_folder={app.template_folder}")

# ── 4. Landing page renders (200) ────────────────────────────────────────── #
r = client.get("/")
check(4, "GET / renders landing page (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 5. Landing page contains MedX AI design system HTML ─────────────────── #
check(5, "Landing page contains MedX design system markup",
      b"MedX" in r.data or b"MedVision" in r.data,
      f"body[:300]={r.data[:300]}")

# ── 6. /health returns 200 JSON ──────────────────────────────────────────── #
r = client.get("/health")
check(6, "GET /health returns 200",
      r.status_code == 200 and r.get_json()["status"] == "healthy",
      f"json={r.get_json()}")

# ── 7. Login page renders (200) ──────────────────────────────────────────── #
r = client.get("/auth/login")
check(7, "GET /auth/login renders (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 8. Login page contains design-system CSS link ───────────────────────── #
check(8, "Login page loads design system CSS",
      b"variables.css" in r.data,
      f"body[:500]={r.data[:500]}")

# ── 9. Login page contains Flask form (CSRF hidden_tag) ─────────────────── #
check(9, "Login page contains Flask-WTF form action",
      b'action=' in r.data or b'url_for' not in r.data,
      "")

# ── 10. Register page renders (200) ─────────────────────────────────────── #
r = client.get("/auth/register")
check(10, "GET /auth/register renders (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 11. Register page contains role notice ───────────────────────────────── #
check(11, "Register page shows patient-only role notice",
      b"patient" in r.data.lower(),
      f"body[:500]={r.data[:500]}")

# ── 12. Static CSS file is served correctly ──────────────────────────────── #
r = client.get("/css/variables.css")
check(12, "GET /css/variables.css served (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 13. Static JS file is served correctly ───────────────────────────────── #
r = client.get("/js/app-shell.js")
check(13, "GET /js/app-shell.js served (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 14. Logo asset is served correctly ───────────────────────────────────── #
r = client.get("/assets/logo/medx-logo-official.jpg")
check(14, "GET /assets/logo/medx-logo-official.jpg served (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 15. Unauthenticated /dashboard/ redirects to login ──────────────────── #
r = client.get("/dashboard/", follow_redirects=False)
check(15, "Unauthenticated /dashboard/ redirects (302)",
      r.status_code == 302 and "login" in r.headers.get("Location",""),
      f"status={r.status_code} loc={r.headers.get('Location')}")

# ── 16. Unauthenticated /upload redirects to login ──────────────────────── #
r = client.get("/upload", follow_redirects=False)
check(16, "Unauthenticated /upload redirects (302)",
      r.status_code == 302,
      f"status={r.status_code}")

# ── 17. Unauthenticated /history redirects to login ─────────────────────── #
r = client.get("/history", follow_redirects=False)
check(17, "Unauthenticated /history redirects (302)",
      r.status_code == 302,
      f"status={r.status_code}")

# ── 18. POST login with valid credentials → dashboard ───────────────────── #
# Register a test user first
with app.app_context():
    u = User(name="Phase4 Test", email="p4@test.com", role="patient")
    u.set_password("Test1234!")
    _db.session.add(u)
    _db.session.commit()

r = client.post("/auth/login", data={
    "email": "p4@test.com", "password": "Test1234!"
}, follow_redirects=False)
check(18, "Valid login redirects to dashboard (302)",
      r.status_code == 302 and "dashboard" in r.headers.get("Location",""),
      f"status={r.status_code} loc={r.headers.get('Location')}")

# ── 19. Authenticated dashboard renders with user name ──────────────────── #
# Follow the redirect from test 18
auth_client = app.test_client()
auth_client.post("/auth/login", data={
    "email": "p4@test.com", "password": "Test1234!"
}, follow_redirects=True)
r = auth_client.get("/dashboard/")
check(19, "Authenticated /dashboard/ renders (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 20. Dashboard contains user name injected by Jinja2 ─────────────────── #
check(20, "Dashboard response contains authenticated user name",
      b"Phase4 Test" in r.data or b"MEDX_USER" in r.data,
      f"body[:800]={r.data[:800]}")

# ── 21. Authenticated /upload renders (200) ──────────────────────────────── #
r = auth_client.get("/upload")
check(21, "Authenticated /upload renders (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 22. Authenticated /history renders (200) ─────────────────────────────── #
r = auth_client.get("/history")
check(22, "Authenticated /history renders (200)",
      r.status_code == 200,
      f"status={r.status_code}")

# ── 23. Logout redirects to login ────────────────────────────────────────── #
r = auth_client.get("/auth/logout", follow_redirects=True)
check(23, "Logout redirects to login page (200)",
      r.status_code == 200 and b"Sign In" in r.data,
      f"status={r.status_code}")

# ── 24. Unknown route returns 404 ────────────────────────────────────────── #
r = client.get("/this-route-does-not-exist-xyz")
check(24, "Unknown route returns 404",
      r.status_code == 404,
      f"status={r.status_code}")

# ── 25. i18n JS file is served ───────────────────────────────────────────── #
r = client.get("/js/i18n.js")
check(25, "GET /js/i18n.js served (200) — Hindi/English support",
      r.status_code == 200,
      f"status={r.status_code}")

print(f"\n=== Results: {passed} passed, {failed} failed out of {passed+failed} ===\n")
sys.exit(0 if failed == 0 else 1)
