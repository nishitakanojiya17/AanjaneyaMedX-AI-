"""
MedVision-RAG — Dashboard Routes
==================================
Blueprint: dashboard
URL prefix: /dashboard
"""

import logging
from flask import Blueprint, render_template
from flask_login import login_required, current_user

logger = logging.getLogger(__name__)

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/dashboard")


@dashboard_bp.route("/")
@login_required
def dashboard():
    """
    Main dashboard — requires authentication.
    Renders the full dashboard application shell with the user's data
    injected as JavaScript constants via the Jinja2 template.
    """
    logger.debug(
        "Dashboard accessed  user_id=%s  role=%s",
        current_user.id,
        current_user.role,
    )
    return render_template("main/dashboard.html")
