"""
MedVision-RAG — Application Configuration
==========================================
Central configuration class loaded by the Flask app factory.

Environment variables are read from .env via python-dotenv.
Sensitive values (SECRET_KEY, DATABASE_URL for production) must
never be committed to version control.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Project root is the directory that contains this file.
BASE_DIR = Path(__file__).resolve().parent

# Load .env from the project root.  Does nothing if the file is absent.
load_dotenv(BASE_DIR / ".env")


class Config:
    """Base configuration shared by all environments."""

    # ------------------------------------------------------------------ #
    # Security                                                             #
    # ------------------------------------------------------------------ #

    SECRET_KEY: str = os.getenv("SECRET_KEY", "change-this-before-production")

    # ------------------------------------------------------------------ #
    # Flask runtime                                                        #
    # ------------------------------------------------------------------ #

    DEBUG: bool = os.getenv("FLASK_DEBUG", "True").lower() == "true"

    # ------------------------------------------------------------------ #
    # Database                                                             #
    # ------------------------------------------------------------------ #

    # instance/ lives inside the project root and is the standard Flask
    # location for runtime-generated files such as the SQLite database.
    _INSTANCE_DIR: Path = BASE_DIR / "instance"

    # Absolute SQLite URI used when DATABASE_URL is not set or is set to
    # a bare relative sqlite:/// value (the common beginner mistake).
    _DEFAULT_SQLITE_URI: str = f"sqlite:///{_INSTANCE_DIR / 'medvision.db'}"

    # Accept DATABASE_URL from the environment only when it looks like a
    # real external database (PostgreSQL, MySQL …).  A relative sqlite:///
    # value from .env is intentionally ignored so the database is always
    # created in instance/ regardless of the shell working directory.
    _env_db_url: str = os.getenv("DATABASE_URL", "")

    if _env_db_url and not _env_db_url.startswith("sqlite:///"):
        SQLALCHEMY_DATABASE_URI: str = _env_db_url
    else:
        SQLALCHEMY_DATABASE_URI: str = _DEFAULT_SQLITE_URI

    SQLALCHEMY_TRACK_MODIFICATIONS: bool = False

    # ------------------------------------------------------------------ #
    # File uploads                                                         #
    # ------------------------------------------------------------------ #

    UPLOAD_FOLDER: str = str(BASE_DIR / "uploads")

    # 16 MB hard limit — large enough for X-ray images, small enough to
    # prevent trivial denial-of-service via oversized uploads.
    MAX_CONTENT_LENGTH: int = 16 * 1024 * 1024  # 16 MB

    ALLOWED_XRAY_EXTENSIONS: set = {"png", "jpg", "jpeg"}

    ALLOWED_REPORT_EXTENSIONS: set = {"pdf", "png", "jpg", "jpeg"}

    # ------------------------------------------------------------------ #
    # Logging                                                              #
    # ------------------------------------------------------------------ #

    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "DEBUG" if DEBUG else "INFO")
