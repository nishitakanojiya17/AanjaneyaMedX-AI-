"""
MedVision-RAG — Patient Management Routes
==========================================
Blueprint: patients
URL prefix: /patients

Routes
------
GET  /patients/                    — patient directory (doctor / nurse only)
GET  /patients/profile             — current patient's own profile
GET  /patients/profile/edit        — edit form for current patient's profile
POST /patients/profile/edit        — save current patient's profile
GET  /patients/<int:patient_id>    — view a patient profile (staff only)

Authorization matrix
--------------------
Route                             Patient  Doctor  Nurse
─────────────────────────────────────────────────────────
GET  /patients/                   ✗        ✓       ✓
GET  /patients/profile            ✓        ✗       ✗
GET  /patients/profile/edit       ✓        ✗       ✗
POST /patients/profile/edit       ✓        ✗       ✗
GET  /patients/<id>               ✗        ✓       ✓

Security decisions:
- Patient IDs in URLs are always verified against the authenticated user's
  role; a patient who changes the URL cannot see another patient's data.
- Phone numbers and addresses are never included in log messages.
- POST routes use Flask-WTF CSRF protection automatically.
- db.session.get() is used for primary-key lookups to leverage the
  identity map and avoid a second SELECT.
"""

import logging
from datetime import datetime

from flask import (
    Blueprint,
    render_template,
    redirect,
    url_for,
    flash,
    abort,
    request,
)
from flask_login import login_required, current_user
from sqlalchemy import or_, func

from backend.extensions import db
from backend.database.models import User, PatientProfile, ROLE_PATIENT
from backend.forms.patient_forms import PatientProfileForm, StaffPatientSearchForm
from backend.utils.decorators import staff_required

logger = logging.getLogger(__name__)

patients_bp = Blueprint("patients", __name__, url_prefix="/patients")


# ── Helpers ────────────────────────────────────────────────────────────── #

def _get_or_create_profile(user: User) -> PatientProfile:
    """
    Return the PatientProfile for a user, creating an empty one if it
    does not exist yet.  Caller is responsible for db.session.commit().
    """
    if user.patient_profile is None:
        profile = PatientProfile(user_id=user.id)
        db.session.add(profile)
        db.session.flush()   # populate profile.id without a full commit
        user.patient_profile = profile
    return user.patient_profile


# ── Patient directory (staff only) ─────────────────────────────────────── #

@patients_bp.route("/")
@login_required
@staff_required
def directory():
    """
    Patient directory — visible to doctors and nurses only.

    Supports free-text search across name, email, and patient-profile ID.
    Results are paginated: 20 per page.
    """
    form = StaffPatientSearchForm(request.args, meta={"csrf": False})
    query_str = (request.args.get("query") or "").strip()
    page = max(1, request.args.get("page", 1, type=int))
    per_page = 20

    stmt = (
        db.select(User)
        .where(User.role == ROLE_PATIENT)
        .order_by(User.name.asc())
    )

    if query_str:
        like = f"%{query_str.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(User.name).like(like),
                func.lower(User.email).like(like),
                func.cast(User.id, db.String).like(like),
            )
        )

    # Paginate manually — SQLAlchemy 2.x paginate helper
    total_stmt = db.select(func.count()).select_from(stmt.subquery())
    total = db.session.execute(total_stmt).scalar_one()

    offset = (page - 1) * per_page
    paginated_stmt = stmt.offset(offset).limit(per_page)
    patients = db.session.execute(paginated_stmt).scalars().all()

    total_pages = max(1, -(-total // per_page))   # ceiling division

    logger.debug(
        "Patient directory accessed  staff_id=%s  role=%s  query=%r  page=%d  results=%d",
        current_user.id, current_user.role, query_str, page, len(patients),
    )

    return render_template(
        "patients/directory.html",
        patients=patients,
        form=form,
        query_str=query_str,
        page=page,
        total_pages=total_pages,
        total=total,
        per_page=per_page,
    )


# ── View a specific patient (staff only) ───────────────────────────────── #

@patients_bp.route("/<int:patient_id>")
@login_required
@staff_required
def view_patient(patient_id: int):
    """
    View an individual patient's profile.
    Only doctors and nurses may access this route.
    """
    patient = db.session.get(User, patient_id)

    if patient is None or patient.role != ROLE_PATIENT:
        abort(404)

    logger.debug(
        "Patient profile viewed  staff_id=%s  patient_id=%s",
        current_user.id, patient_id,
    )

    return render_template(
        "patients/view_patient.html",
        patient=patient,
        profile=patient.patient_profile,
    )


# ── Current patient's own profile (read) ───────────────────────────────── #

@patients_bp.route("/profile")
@login_required
def my_profile():
    """
    A patient views their own profile.
    Doctors and nurses are redirected to the dashboard — they have no
    patient profile of their own in this system.
    """
    if not current_user.is_patient:
        flash("That page is for patient accounts.", "info")
        return redirect(url_for("dashboard.dashboard"))

    # Ensure a profile row exists (lazy creation)
    with db.session.begin_nested():
        profile = _get_or_create_profile(current_user)
    db.session.commit()

    return render_template(
        "patients/my_profile.html",
        profile=profile,
    )


# ── Current patient's own profile (edit) ───────────────────────────────── #

@patients_bp.route("/profile/edit", methods=["GET", "POST"])
@login_required
def edit_profile():
    """
    Patient edits their own profile.
    Staff roles are redirected — they have no patient profile here.
    Patients may only edit their own profile; they cannot supply
    another user's ID through the URL.
    """
    if not current_user.is_patient:
        flash("Profile editing is for patient accounts.", "info")
        return redirect(url_for("dashboard.dashboard"))

    # Ensure a profile row exists
    with db.session.begin_nested():
        profile = _get_or_create_profile(current_user)
    db.session.commit()

    # Pre-populate the form with existing values on GET
    form = PatientProfileForm(obj=profile)

    if form.validate_on_submit():
        # Apply submitted values to the profile object
        form.populate_obj(profile)

        # Coerce empty string to None for nullable fields
        if not form.gender.data:
            profile.gender = None
        if not form.blood_group.data:
            profile.blood_group = None
        if not form.phone.data:
            profile.phone = None
        if not form.address.data:
            profile.address = None
        if not form.emergency_contact_name.data:
            profile.emergency_contact_name = None
        if not form.emergency_contact_phone.data:
            profile.emergency_contact_phone = None

        profile.touch()
        db.session.commit()

        logger.info("Patient profile updated  user_id=%s", current_user.id)
        flash("Your profile has been updated.", "success")
        return redirect(url_for("patients.my_profile"))

    return render_template(
        "patients/edit_profile.html",
        form=form,
        profile=profile,
    )
