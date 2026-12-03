"""
MedVision-RAG — Main Routes
==============================
Blueprint: main
URL prefix: /

Routes
------
GET /           — Landing page (index.html)
GET /health     — JSON health check (used by monitoring / uptime tools)
GET /upload     — Upload workspace (requires login)
GET /history    — Analysis history (requires login)
"""

import logging
from flask import Blueprint, jsonify, render_template
from flask_login import login_required

logger = logging.getLogger(__name__)

main_bp = Blueprint("main", __name__)


@main_bp.route("/")
def home():
    """
    Render the landing page.
    Works for both authenticated and unauthenticated visitors.
    The template uses current_user to conditionally show Sign In vs Dashboard.
    """
    return render_template("main/index.html")


@main_bp.route("/health")
def health():
    """JSON health-check endpoint — does not require authentication."""
    return jsonify({
        "status": "healthy",
        "application": "MedVision-RAG",
        "backend": "Flask",
        "version": "1.0",
    })


@main_bp.route("/upload")
@login_required
def upload():
    """Upload workspace — requires authentication."""
    logger.debug(
        "Upload page accessed  user_id=%s", __import__('flask_login').current_user.id
    )
    return render_template("main/upload.html")


@main_bp.route("/history")
@login_required
def history():
    """Analysis history page — requires authentication."""
    return render_template("main/history.html")
