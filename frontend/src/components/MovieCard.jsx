import { Heart, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api";

export function getMediaType(item, fallback = "movie") {
  return item.media_type || item.mediaType || (item.first_air_date ? "tv" : fallback);
}

export function getTitle(item) {
  return item.title || item.name || item.original_title || item.original_name || "Untitled";
}

export function getDate(item) {
  return item.release_date || item.first_air_date || item.releaseDate || "";
}

export default function MovieCard({ item, favoriteIds = new Set(), onToggleFavorite }) {
  const mediaType = getMediaType(item);
  const title = getTitle(item);
  const date = getDate(item);
  const tmdbId = item.id || item.tmdbId;
  const favoriteKey = `${mediaType}:${tmdbId}`;
  const isFavorite = favoriteIds.has(favoriteKey);

  return (
    <article className="movie-card">
      <Link to={`/details/${mediaType}/${tmdbId}`} className="poster-link" aria-label={title}>
        <img src={imageUrl(item.poster_path || item.posterPath)} alt={`${title} poster`} />
      </Link>
      <div className="movie-card-body">
        <div>
          <p className="eyebrow">{mediaType === "tv" ? "TV Show" : "Movie"}</p>
          <h3>{title}</h3>
          <p className="muted">{date ? date.slice(0, 4) : "Release date TBA"}</p>
        </div>
        <div className="card-meta">
          <span className="rating-pill">
            <Star size={15} fill="currentColor" />
            {Number(item.vote_average || 0).toFixed(1)}
          </span>
          {onToggleFavorite && (
            <button
              className={`icon-button ${isFavorite ? "active" : ""}`}
              onClick={() =>
                onToggleFavorite({
                  mediaType,
                  tmdbId,
                  title,
                  posterPath: item.poster_path || item.posterPath,
                  releaseDate: date
                })
              }
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              title={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
