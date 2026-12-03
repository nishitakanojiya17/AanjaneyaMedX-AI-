"""
MedVision-RAG — Authentication Routes
========================================
Blueprint: auth
URL prefix: /auth

Routes
------
GET  /auth/login      — render login form
POST /auth/login      — process login
GET  /auth/register   — render patient registration form
POST /auth/register   — process patient registration
GET  /auth/logout     — log out current user

Security decisions:
- Role is ALWAYS assigned server-side.  The browser never supplies it.
- Invalid login returns a generic error that does not reveal whether the
  email exists (prevents user-enumeration attacks).
- Passwords are hashed by the User model; plain text never touches the DB.
- CSRF tokens are validated automatically by Flask-WTF on every POST.
- Doctor/nurse accounts cannot be created through any public route.
"""

import logging
from flask import (
    Blueprint,
    render_template,
    redirect,
    url_for,
    flash,
    request,
)
from flask_login import login_user, logout_user, login_required, current_user

from backend.extensions import db
from backend.database.models import User
from backend.forms.auth_forms import RegistrationForm, LoginForm
from backend.utils.decorators import VALID_ROLES, STAFF_ROLES

logger = logging.getLogger(__name__)

auth_bp = Blueprint("auth", __name__, url_prefix="/auth")


# --------------------------------------------------------------------------- #
# Login                                                                        #
# --------------------------------------------------------------------------- #

@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    """
    Render the login page and process credentials.

    Authenticated users are redirected to the dashboard immediately.
    After a successful login the user is sent to the 'next' parameter
    if it is a safe relative URL, otherwise to the dashboard.
    """
    if current_user.is_authenticated:
        return redirect(url_for("dashboard.dashboard"))

    form = LoginForm()

    if form.validate_on_submit():
        email = form.email.data.strip().lower()
        user = db.session.execute(
            db.select(User).filter_by(email=email)
        ).scalar_one_or_none()

        # Generic error — deliberately does not reveal whether the email
        # is registered.
        if user is None or not user.check_password(form.password.data):
            logger.warning(
                "Failed login attempt  email_domain=%s",
                email.split("@")[-1] if "@" in email else "unknown",
            )
            flash("Invalid email or password.", "danger")
            return render_template("auth/login.html", form=form, title="Sign In")

        login_user(user, remember=form.remember_me.data)
        logger.info(
            "User logged in  user_id=%s  role=%s", user.id, user.role
        )

        # Honour the 'next' redirect if it is a safe relative path.
        next_page = request.args.get("next")
        if next_page and next_page.startswith("/"):
            return redirect(next_page)

        return redirect(url_for("dashboard.dashboard"))

    return render_template("auth/login.html", form=form, title="Sign In")


# --------------------------------------------------------------------------- #
# Patient registration                                                         #
# --------------------------------------------------------------------------- #

@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    """
    Public patient self-registration.

    The role is hard-coded to 'patient' — it is NEVER read from the
    submitted form or from the request body.
    """
    if current_user.is_authenticated:
        return redirect(url_for("dashboard.dashboard"))

    form = RegistrationForm()

    if form.validate_on_submit():
        email = form.email.data.strip().lower()

        # Duplicate-email check.
        existing = db.session.execute(
            db.select(User).filter_by(email=email)
        ).scalar_one_or_none()

        if existing:
            flash(
                "An account with that email address already exists. "
                "Please sign in or use a different email.",
                "warning",
            )
            return render_template(
                "auth/register.html", form=form, title="Create Account"
            )

        # Role is always 'patient' for public registration.
        new_user = User(
            name=form.name.data.strip(),
            email=email,
            role="patient",
        )
        new_user.set_password(form.password.data)

        db.session.add(new_user)
        db.session.commit()

        logger.info(
            "New patient registered  user_id=%s", new_user.id
        )

        flash(
            "Account created successfully. Please sign in.",
            "success",
        )
        return redirect(url_for("auth.login"))

    return render_template(
        "auth/register.html", form=form, title="Create Account"
    )


# --------------------------------------------------------------------------- #
# Logout                                                                       #
# --------------------------------------------------------------------------- #

@auth_bp.route("/logout")
@login_required
def logout():
    """Log out the current user and redirect to the login page."""
    logger.info("User logged out  user_id=%s", current_user.id)
    logout_user()
    flash("You have been signed out.", "info")
    return redirect(url_for("auth.login"))
