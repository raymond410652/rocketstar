from flask import Flask

from .config import Config
from .extensions import cors, db
from .routes.api import api_bp


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    app.register_blueprint(api_bp)

    with app.app_context():
        db.create_all()

    return app
