"""
MedVision-RAG — Application-Level Error Handlers
==================================================
register_error_handlers(app) is called once from the app factory.

Both handlers return JSON for now.  When HTML templates are introduced
in Phase 4, these functions will be updated to render_template() instead.

Security note:
- The 500 handler logs the full exception server-side but returns only a
  generic message to the client.  Stack traces are never sent to the
  browser.
"""

import logging
from flask import jsonify

logger = logging.getLogger(__name__)


def register_error_handlers(app) -> None:
    """
    Attach 403, 404, and 500 error handlers to the Flask app.

    Args:
        app: The Flask application instance.
    """

    @app.errorhandler(403)
    def forbidden(error):
        """Return a JSON 403 when a role check fails."""
        return (
            jsonify({
                "error": "Forbidden",
                "message": "You do not have permission to access this resource.",
                "status_code": 403,
            }),
            403,
        )

    @app.errorhandler(404)
    def not_found(error):
        """Return a JSON 404 response for any unknown route."""
        return (
            jsonify({
                "error": "Not Found",
                "message": "The requested resource does not exist.",
                "status_code": 404,
            }),
            404,
        )

    @app.errorhandler(500)
    def internal_server_error(error):
        """
        Log the exception details server-side and return a generic JSON
        500 response.  The actual exception is never exposed to the client.
        """
        logger.exception(
            "Internal server error — this should never reach a user: %s",
            error,
        )
        return (
            jsonify({
                "error": "Internal Server Error",
                "message": (
                    "An unexpected error occurred. "
                    "Please try again or contact support."
                ),
                "status_code": 500,
            }),
            500,
        )
