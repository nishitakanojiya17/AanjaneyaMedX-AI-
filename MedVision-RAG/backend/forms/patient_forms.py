"""
MedVision-RAG — Patient Profile Forms
=======================================
WTForms forms for patient profile management.

Security notes:
- Role and user_id are NEVER submitted by the browser; they are always
  set server-side.
- Phone numbers are stored but not validated beyond length to avoid
  country-specific bias.
- All sensitive fields that are optional are marked Optional() so an
  empty submission is accepted.
"""

from flask_wtf import FlaskForm
from wtforms import (
    StringField,
    SelectField,
    DateField,
    TextAreaField,
    SubmitField,
)
from wtforms.validators import (
    DataRequired,
    Length,
    Optional,
    Regexp,
    ValidationError,
)

from backend.database.models import VALID_BLOOD_GROUPS, VALID_GENDERS


class PatientProfileForm(FlaskForm):
    """
    Patient self-service profile update form.
    All fields except submit are optional — a patient may update
    individual fields without filling everything in.
    """

    date_of_birth = DateField(
        "Date of Birth",
        format="%Y-%m-%d",
        validators=[Optional()],
        render_kw={"type": "date"},
    )

    gender = SelectField(
        "Gender",
        choices=[("", "— Select —")]
        + [(g, g) for g in sorted(VALID_GENDERS)],
        validators=[Optional()],
    )

    phone = StringField(
        "Phone Number",
        validators=[
            Optional(),
            Length(max=20, message="Phone number must be 20 characters or fewer."),
            Regexp(
                r"^[+\d\s\-()]*$",
                message="Phone may only contain digits, spaces, +, -, and parentheses.",
            ),
        ],
    )

    address = TextAreaField(
        "Address",
        validators=[
            Optional(),
            Length(max=300, message="Address must be 300 characters or fewer."),
        ],
        render_kw={"rows": 3},
    )

    emergency_contact_name = StringField(
        "Emergency Contact Name",
        validators=[
            Optional(),
            Length(max=100),
        ],
    )

    emergency_contact_phone = StringField(
        "Emergency Contact Phone",
        validators=[
            Optional(),
            Length(max=20),
            Regexp(
                r"^[+\d\s\-()]*$",
                message="Phone may only contain digits, spaces, +, -, and parentheses.",
            ),
        ],
    )

    blood_group = SelectField(
        "Blood Group",
        choices=[("", "— Unknown / Not recorded —")]
        + [(bg, bg) for bg in sorted(VALID_BLOOD_GROUPS)],
        validators=[Optional()],
    )

    submit = SubmitField("Save Profile")

    def validate_gender(self, field):
        """Accept empty string (not set) or a valid gender value."""
        if field.data and field.data not in VALID_GENDERS:
            raise ValidationError("Select a valid gender option.")

    def validate_blood_group(self, field):
        """Accept empty string (not set) or a valid blood group."""
        if field.data and field.data not in VALID_BLOOD_GROUPS:
            raise ValidationError("Select a valid blood group.")


class StaffPatientSearchForm(FlaskForm):
    """
    Search/filter form for the patient directory (staff only).
    GET-based: no CSRF needed, but FlaskForm includes it anyway.
    """

    query = StringField(
        "Search",
        validators=[
            Optional(),
            Length(max=120, message="Search query must be 120 characters or fewer."),
        ],
        render_kw={"placeholder": "Search by name, email, or patient ID…"},
    )

    submit = SubmitField("Search")
