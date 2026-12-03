"""
MedVision-RAG — Authentication Forms
======================================
WTForms form classes for patient registration and user login.

Security notes:
- Role is NOT a user-submitted field.  It is assigned server-side only.
- Passwords are validated for minimum length here; hashing happens in
  the route/service layer.
- CSRF protection is provided by Flask-WTF automatically when the form
  is rendered with {{ form.hidden_tag() }} in the template.
"""

from flask_wtf import FlaskForm
from wtforms import StringField, PasswordField, SubmitField, BooleanField
from wtforms.validators import (
    DataRequired,
    Email,
    EqualTo,
    Length,
    Regexp,
    ValidationError,
)


class RegistrationForm(FlaskForm):
    """
    Public patient self-registration form.

    Role is intentionally absent — it is always set to 'patient'
    by the route handler, never read from this form.
    """

    name = StringField(
        "Full Name",
        validators=[
            DataRequired(message="Full name is required."),
            Length(
                min=2,
                max=100,
                message="Name must be between 2 and 100 characters.",
            ),
            # Allow letters, spaces, hyphens, and apostrophes (e.g. O'Brien).
            Regexp(
                r"^[A-Za-z\s\-']+$",
                message="Name may only contain letters, spaces, hyphens, and apostrophes.",
            ),
        ],
    )

    email = StringField(
        "Email Address",
        validators=[
            DataRequired(message="Email address is required."),
            Email(message="Enter a valid email address."),
            Length(max=120, message="Email must not exceed 120 characters."),
        ],
    )

    password = PasswordField(
        "Password",
        validators=[
            DataRequired(message="Password is required."),
            Length(
                min=8,
                max=128,
                message="Password must be at least 8 characters.",
            ),
        ],
    )

    confirm_password = PasswordField(
        "Confirm Password",
        validators=[
            DataRequired(message="Please confirm your password."),
            EqualTo("password", message="Passwords must match."),
        ],
    )

    submit = SubmitField("Create Account")


class LoginForm(FlaskForm):
    """
    Login form for all user roles.

    Error messages are intentionally generic — they do not reveal whether
    an email address exists in the system.
    """

    email = StringField(
        "Email Address",
        validators=[
            DataRequired(message="Email address is required."),
            Email(message="Enter a valid email address."),
        ],
    )

    password = PasswordField(
        "Password",
        validators=[
            DataRequired(message="Password is required."),
        ],
    )

    remember_me = BooleanField("Remember me")

    submit = SubmitField("Sign In")
