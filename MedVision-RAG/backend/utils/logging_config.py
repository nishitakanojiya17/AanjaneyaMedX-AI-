"""
MedVision-RAG — Logging Configuration
======================================
Call configure_logging(app) once from the app factory.

Design decisions:
- A guard (_LOGGING_CONFIGURED) prevents duplicate handlers when the app
  factory is called more than once (common in testing).
- Only a StreamHandler (console) is configured here; file-based handlers
  can be added in a later phase without changing call sites.
- Sensitive fields (passwords, keys, patient identifiers) must never be
  passed to logger calls — this module cannot enforce that, but the
  docstring sets the expectation for contributors.
"""

import logging
import sys

# Module-level guard: set to True after the first call so that re-running
# configure_logging() during tests does not add duplicate handlers.
_LOGGING_CONFIGURED: bool = False


def configure_logging(app) -> None:
    """
    Attach a console handler to the Flask app logger and to the root
    logger.  Safe to call multiple times — only the first call acts.

    Args:
        app: The Flask application instance.
    """
    global _LOGGING_CONFIGURED
    if _LOGGING_CONFIGURED:
        return

    log_level_name: str = app.config.get("LOG_LEVEL", "DEBUG")
    log_level: int = getattr(logging, log_level_name.upper(), logging.DEBUG)

    # Format: timestamp  severity  logger-name  message
    formatter = logging.Formatter(
        fmt="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    console_handler.setFormatter(formatter)

    # Configure the root logger so that SQLAlchemy and other libraries
    # respect the same level and format.
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    # Only add our handler if root has no handlers yet (avoids
    # double-printing when running under pytest or gunicorn).
    if not root_logger.handlers:
        root_logger.addHandler(console_handler)

    # Configure the Flask app logger.
    # Disable propagation so messages don't travel up to root a second time
    # (which would print each line twice when both loggers share a handler).
    app.logger.setLevel(log_level)
    app.logger.handlers.clear()
    app.logger.propagate = True   # let root handle output — no extra handler

    _LOGGING_CONFIGURED = True

    app.logger.info(
        "MedVision-RAG logging initialised  level=%s", log_level_name
    )
