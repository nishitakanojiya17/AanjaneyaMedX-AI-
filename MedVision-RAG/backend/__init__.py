"""
MedVision-RAG — Application Factory
=====================================
create_app() is the single entry point for building the Flask application.
It is intentionally kept thin: configuration, extensions, blueprints, and
cross-cutting concerns (logging, error handlers) are each delegated to
dedicated modules.
"""

from flask import Flask
from pathlib import Path

from config import Config
from backend.extensions import db, login_manager
from backend.utils.logging_config import configure_logging
from backend.utils.error_handlers import register_error_handlers


def create_app(config_class=Config):
    """
    Flask application factory.

    Args:
        config_class: A configuration class (default: Config).
                      Pass a test-specific class during automated tests.

    Returns:
        A fully initialised Flask application instance.
    """

    project_root = Path(__file__).resolve().parent.parent

    # template_folder: Jinja2 templates live in frontend/templates/
    # static_folder:   The existing frontend uses paths like css/variables.css,
    #                  js/app-shell.js, assets/logo/medx-logo.svg — all relative
    #                  to frontend/.  Pointing static_folder at frontend/ makes
    #                  Flask serve them at /css/, /js/, /assets/ — matching the
    #                  paths already hard-coded in every HTML file.
    app = Flask(
        __name__,
        template_folder=str(project_root / "frontend" / "templates"),
        static_folder=str(project_root / "frontend"),
        static_url_path="",
    )

    # ------------------------------------------------------------------ #
    # Configuration                                                        #
    # ------------------------------------------------------------------ #
    app.config.from_object(config_class)

    # Ensure instance/ directory exists before SQLAlchemy tries to create
    # the SQLite file.
    instance_dir = project_root / "instance"
    instance_dir.mkdir(parents=True, exist_ok=True)

    # ------------------------------------------------------------------ #
    # Logging  (must come early so all subsequent steps can log)          #
    # ------------------------------------------------------------------ #
    configure_logging(app)

    app.logger.debug("App factory started  config=%s", config_class.__name__)
    app.logger.debug(
        "Database URI: %s", app.config["SQLALCHEMY_DATABASE_URI"]
    )

    # ------------------------------------------------------------------ #
    # Extensions                                                           #
    # ------------------------------------------------------------------ #
    db.init_app(app)
    login_manager.init_app(app)

    # ------------------------------------------------------------------ #
    # User loader (Flask-Login)                                            #
    # ------------------------------------------------------------------ #
    from backend.database.models import User

    @login_manager.user_loader
    def load_user(user_id):
        return db.session.get(User, int(user_id))

    # ------------------------------------------------------------------ #
    # Blueprints                                                           #
    # ------------------------------------------------------------------ #
    from backend.routes.main import main_bp
    from backend.routes.auth import auth_bp
    from backend.routes.dashboard import dashboard_bp
    from backend.routes.patients import patients_bp

    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(patients_bp)

    app.logger.debug(
        "Blueprints registered: %s", list(app.blueprints.keys())
    )

    # ------------------------------------------------------------------ #
    # Error handlers                                                       #
    # ------------------------------------------------------------------ #
    register_error_handlers(app)

    # ------------------------------------------------------------------ #
    # Database tables                                                      #
    # ------------------------------------------------------------------ #
    with app.app_context():
        db.create_all()
        app.logger.debug("db.create_all() completed")

    app.logger.info("MedVision-RAG application ready")
    return app
