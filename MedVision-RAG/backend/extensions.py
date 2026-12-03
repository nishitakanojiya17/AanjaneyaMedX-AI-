
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager

# Database extension
db = SQLAlchemy()

# Login management extension
login_manager = LoginManager()

# Redirect unauthenticated users to login page
login_manager.login_view = "auth.login"
login_manager.login_message = "Please log in to access this page."
login_manager.login_message_category = "warning"
