from __future__ import annotations

from functools import wraps
from pathlib import Path

import firebase_admin
from firebase_admin import auth as firebase_auth
from firebase_admin import credentials
from flask import current_app, g, jsonify, request

from .extensions import db
from .models import User


def _initialize_firebase() -> bool:
    if firebase_admin._apps:
        return True

    credentials_path = current_app.config.get("FIREBASE_CREDENTIALS_PATH")
    if not credentials_path:
        return False

    credentials_file = Path(credentials_path)
    if not credentials_file.exists():
        current_app.logger.warning("Firebase credentials file not found: %s", credentials_file)
        return False

    project_id = current_app.config.get("FIREBASE_PROJECT_ID") or None
    cred = credentials.Certificate(str(credentials_file))
    firebase_admin.initialize_app(cred, {"projectId": project_id} if project_id else None)
    return True


def verify_token_from_request():
    auth_header = request.headers.get("Authorization", "")
    if not auth_header.startswith("Bearer "):
        return None

    token = auth_header.removeprefix("Bearer ").strip()
    if not token:
        return None

    if not _initialize_firebase():
        raise ValueError("Firebase Admin is not configured on the backend.")

    return firebase_auth.verify_id_token(token)


def get_or_create_user(decoded_token: dict) -> User:
    firebase_uid = decoded_token["uid"]
    email = decoded_token.get("email") or f"{firebase_uid}@moviemagic.local"
    display_name = (
        decoded_token.get("name")
        or decoded_token.get("displayName")
        or email.split("@")[0]
    )
    photo_url = decoded_token.get("picture")

    user = User.query.filter_by(firebase_uid=firebase_uid).first()
    if user is None:
        user = User(
            firebase_uid=firebase_uid,
            email=email,
            display_name=display_name,
            photo_url=photo_url,
        )
        db.session.add(user)
    else:
        user.email = email
        user.display_name = display_name
        user.photo_url = photo_url

    db.session.commit()
    return user


def require_auth(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        try:
            decoded_token = verify_token_from_request()
        except Exception as exc:  # pragma: no cover - defensive auth path
            return jsonify({"error": str(exc)}), 401

        if not decoded_token:
            return jsonify({"error": "Authentication required."}), 401

        g.current_user = get_or_create_user(decoded_token)
        g.current_token = decoded_token
        return view(*args, **kwargs)

    return wrapped
