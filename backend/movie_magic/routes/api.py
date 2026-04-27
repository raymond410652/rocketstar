from __future__ import annotations

from flask import Blueprint, jsonify, g, request

from ..auth import require_auth
from ..extensions import db
from ..models import Favorite, Review
from ..tmdb import tmdb_client


api_bp = Blueprint("api", __name__, url_prefix="/api")


def serialize_review(review: Review):
    return {
        "id": review.id,
        "userId": review.user_id,
        "displayName": review.user.display_name,
        "photoUrl": review.user.photo_url,
        "mediaType": review.media_type,
        "tmdbId": review.tmdb_id,
        "title": review.title,
        "body": review.body,
        "rating": review.rating,
        "createdAt": review.created_at.isoformat(),
        "updatedAt": review.updated_at.isoformat(),
    }


def serialize_favorite(favorite: Favorite):
    return {
        "id": favorite.id,
        "mediaType": favorite.media_type,
        "tmdbId": favorite.tmdb_id,
        "title": favorite.title,
        "posterPath": favorite.poster_path,
        "releaseDate": favorite.release_date,
        "createdAt": favorite.created_at.isoformat(),
    }


@api_bp.get("/health")
def health_check():
    return jsonify({"status": "ok"})


@api_bp.get("/home")
def get_home():
    try:
        return jsonify(tmdb_client.get_home_sections())
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@api_bp.get("/genres")
def get_genres():
    try:
        return jsonify(tmdb_client.get_genres())
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@api_bp.get("/search")
def search():
    query = request.args.get("query", "").strip()
    media_type = request.args.get("media_type", "all").strip() or "all"
    genre = request.args.get("genre")
    year = request.args.get("year")

    if media_type not in {"all", "movie", "tv"}:
        return jsonify({"error": "media_type must be all, movie, or tv"}), 400

    try:
        results = tmdb_client.search(query, media_type, genre, year)
        return jsonify({"results": results})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@api_bp.get("/details/<media_type>/<int:tmdb_id>")
def get_details(media_type: str, tmdb_id: int):
    if media_type not in {"movie", "tv"}:
        return jsonify({"error": "Invalid media type."}), 400

    try:
        return jsonify(tmdb_client.get_details(media_type, tmdb_id))
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@api_bp.get("/reviews/<media_type>/<int:tmdb_id>")
def list_reviews(media_type: str, tmdb_id: int):
    reviews = (
        Review.query.filter_by(media_type=media_type, tmdb_id=tmdb_id)
        .order_by(Review.updated_at.desc())
        .all()
    )
    return jsonify({"reviews": [serialize_review(review) for review in reviews]})


@api_bp.post("/reviews/<media_type>/<int:tmdb_id>")
@require_auth
def upsert_review(media_type: str, tmdb_id: int):
    payload = request.get_json(silent=True) or {}
    title = (payload.get("title") or "").strip()
    body = (payload.get("body") or "").strip()
    rating = payload.get("rating")

    if not title or not body:
        return jsonify({"error": "Review title and body are required."}), 400
    if not isinstance(rating, int) or not 1 <= rating <= 10:
        return jsonify({"error": "Rating must be an integer between 1 and 10."}), 400

    review = Review.query.filter_by(
        user_id=g.current_user.id,
        media_type=media_type,
        tmdb_id=tmdb_id,
    ).first()

    if review is None:
        review = Review(
            user_id=g.current_user.id,
            media_type=media_type,
            tmdb_id=tmdb_id,
            title=title,
            body=body,
            rating=rating,
        )
        db.session.add(review)
    else:
        review.title = title
        review.body = body
        review.rating = rating

    db.session.commit()
    return jsonify({"review": serialize_review(review)})


@api_bp.delete("/reviews/<int:review_id>")
@require_auth
def delete_review(review_id: int):
    review = Review.query.filter_by(id=review_id, user_id=g.current_user.id).first()
    if review is None:
        return jsonify({"error": "Review not found."}), 404

    db.session.delete(review)
    db.session.commit()
    return jsonify({"success": True})


@api_bp.get("/favorites")
@require_auth
def list_favorites():
    favorites = (
        Favorite.query.filter_by(user_id=g.current_user.id)
        .order_by(Favorite.created_at.desc())
        .all()
    )
    return jsonify({"favorites": [serialize_favorite(favorite) for favorite in favorites]})


@api_bp.post("/favorites")
@require_auth
def add_favorite():
    payload = request.get_json(silent=True) or {}
    media_type = (payload.get("mediaType") or "").strip()
    tmdb_id = payload.get("tmdbId")
    title = (payload.get("title") or "").strip()

    if media_type not in {"movie", "tv"}:
        return jsonify({"error": "mediaType must be movie or tv."}), 400
    if not isinstance(tmdb_id, int):
        return jsonify({"error": "tmdbId must be an integer."}), 400
    if not title:
        return jsonify({"error": "title is required."}), 400

    favorite = Favorite.query.filter_by(
        user_id=g.current_user.id,
        media_type=media_type,
        tmdb_id=tmdb_id,
    ).first()
    if favorite is None:
        favorite = Favorite(
            user_id=g.current_user.id,
            media_type=media_type,
            tmdb_id=tmdb_id,
            title=title,
            poster_path=payload.get("posterPath"),
            release_date=payload.get("releaseDate"),
        )
        db.session.add(favorite)
        db.session.commit()

    return jsonify({"favorite": serialize_favorite(favorite)})


@api_bp.delete("/favorites/<media_type>/<int:tmdb_id>")
@require_auth
def remove_favorite(media_type: str, tmdb_id: int):
    favorite = Favorite.query.filter_by(
        user_id=g.current_user.id,
        media_type=media_type,
        tmdb_id=tmdb_id,
    ).first()
    if favorite is None:
        return jsonify({"error": "Favorite not found."}), 404

    db.session.delete(favorite)
    db.session.commit()
    return jsonify({"success": True})


@api_bp.get("/profile")
@require_auth
def get_profile():
    user = g.current_user
    return jsonify(
        {
            "profile": {
                "email": user.email,
                "displayName": user.display_name,
                "photoUrl": user.photo_url,
                "alertFavorites": user.alert_favorites,
                "alertReleases": user.alert_releases,
                "alertReviews": user.alert_reviews,
                "favoriteCount": len(user.favorites),
                "reviewCount": len(user.reviews),
            }
        }
    )


@api_bp.put("/profile")
@require_auth
def update_profile():
    payload = request.get_json(silent=True) or {}
    user = g.current_user

    display_name = (payload.get("displayName") or user.display_name).strip()
    user.display_name = display_name or user.display_name
    user.alert_favorites = bool(payload.get("alertFavorites", user.alert_favorites))
    user.alert_releases = bool(payload.get("alertReleases", user.alert_releases))
    user.alert_reviews = bool(payload.get("alertReviews", user.alert_reviews))
    db.session.commit()

    return jsonify(
        {
            "profile": {
                "email": user.email,
                "displayName": user.display_name,
                "photoUrl": user.photo_url,
                "alertFavorites": user.alert_favorites,
                "alertReleases": user.alert_releases,
                "alertReviews": user.alert_reviews,
                "favoriteCount": len(user.favorites),
                "reviewCount": len(user.reviews),
            }
        }
    )
