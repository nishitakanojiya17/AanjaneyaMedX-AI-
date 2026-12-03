"""
MedVision-RAG — Role-Based Authorization Decorators
=====================================================
Usage in route handlers:

    from backend.utils.decorators import roles_required, doctor_required

    @app.route('/admin/create-staff')
    @login_required
    @roles_required('doctor')
    def create_staff():
        ...

Design decisions:
- roles_required() accepts one or more role strings so a single route can
  be shared by, say, doctors and nurses.
- Each decorator preserves the original function name via functools.wraps,
  which is required for Flask's endpoint naming to work correctly.
- Flask-Login's @login_required must always be applied BEFORE these
  decorators in the decorator stack (i.e. listed AFTER @login_required
  in source order) so that unauthenticated requests are caught first.
"""

import logging
from functools import wraps
from flask import abort, flash, redirect, url_for
from flask_login import current_user

logger = logging.getLogger(__name__)

# The complete set of valid roles.  Any role string outside this set is
# rejected at registration time and by the decorators below.
VALID_ROLES: frozenset = frozenset({"doctor", "nurse", "patient"})

# Roles that may never be chosen through public self-registration.
STAFF_ROLES: frozenset = frozenset({"doctor", "nurse"})


def roles_required(*roles):
    """
    Decorator factory.  Restricts a route to users whose role is in
    the provided list.

    Args:
        *roles: One or more role strings (e.g. 'doctor', 'nurse').

    Returns:
        A decorator that aborts with 403 if the current user's role is
        not in the allowed set.

    Example:
        @roles_required('doctor', 'nurse')
        def view_patient_record():
            ...
    """
    allowed = frozenset(roles)

    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            if not current_user.is_authenticated:
                # This case is normally caught by @login_required first,
                # but guard here as well for safety.
                return redirect(url_for("auth.login"))

            if current_user.role not in allowed:
                logger.warning(
                    "Unauthorised access attempt  user_id=%s  role=%s  "
                    "required_one_of=%s",
                    current_user.id,
                    current_user.role,
                    sorted(allowed),
                )
                flash(
                    "You do not have permission to access that page.",
                    "danger",
                )
                abort(403)

            return f(*args, **kwargs)

        return decorated_function

    return decorator


def doctor_required(f):
    """Shorthand: restrict a route to doctors only."""
    return roles_required("doctor")(f)


def nurse_required(f):
    """Shorthand: restrict a route to nurses only."""
    return roles_required("nurse")(f)


def patient_required(f):
    """Shorthand: restrict a route to patients only."""
    return roles_required("patient")(f)


def staff_required(f):
    """Shorthand: restrict a route to doctors and nurses (clinical staff)."""
    return roles_required("doctor", "nurse")(f)
