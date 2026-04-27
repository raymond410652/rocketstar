import { Heart, Play, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api, imageUrl } from "../api";
import ReviewPanel from "../components/ReviewPanel.jsx";
import { getDate, getTitle } from "../components/MovieCard.jsx";
import { useFavorites } from "../hooks/useFavorites.js";

export default function DetailsPage() {
  const { mediaType, tmdbId } = useParams();
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const { favoriteIds, toggleFavorite, error: favoriteError } = useFavorites();

  useEffect(() => {
    setDetails(null);
    setError("");
    api
      .details(mediaType, tmdbId)
      .then(setDetails)
      .catch((err) => setError(err.message));
  }, [mediaType, tmdbId]);

  const trailer = useMemo(() => {
    return details?.videos?.results?.find(
      (video) => video.site === "YouTube" && video.type === "Trailer"
    );
  }, [details]);

  if (error) {
    return <main className="page-shell error-text">{error}</main>;
  }

  if (!details) {
    return <main className="page-shell">Loading details...</main>;
  }

  const title = getTitle(details);
  const date = getDate(details);
  const favoriteKey = `${mediaType}:${Number(tmdbId)}`;
  const isFavorite = favoriteIds.has(favoriteKey);

  return (
    <main className="details-page">
      <section
        className="details-hero"
        style={{
          backgroundImage: details.backdrop_path
            ? `linear-gradient(90deg, rgba(17, 14, 13, 0.96), rgba(17, 14, 13, 0.62)), url(${imageUrl(
                details.backdrop_path,
                "original"
              )})`
            : undefined
        }}
      >
        <div className="details-content">
          <img className="details-poster" src={imageUrl(details.poster_path)} alt={`${title} poster`} />
          <div className="details-copy">
            <p className="eyebrow">{mediaType === "tv" ? "TV Show" : "Movie"}</p>
            <h1>{title}</h1>
            <p className="details-tagline">{details.tagline || details.overview}</p>
            <div className="detail-stats">
              <span>
                <Star size={17} fill="currentColor" />
                {Number(details.vote_average || 0).toFixed(1)}
              </span>
              <span>{date ? date.slice(0, 4) : "TBA"}</span>
              <span>{details.runtime ? `${details.runtime} min` : `${details.number_of_seasons || 0} seasons`}</span>
            </div>
            <div className="details-actions">
              {trailer && (
                <a
                  className="primary-button"
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Play size={18} fill="currentColor" />
                  Trailer
                </a>
              )}
              <button
                className={`secondary-button ${isFavorite ? "active" : ""}`}
                onClick={() =>
                  toggleFavorite({
                    mediaType,
                    tmdbId: Number(tmdbId),
                    title,
                    posterPath: details.poster_path,
                    releaseDate: date
                  })
                }
              >
                <Heart size={18} fill={isFavorite ? "currentColor" : "none"} />
                {isFavorite ? "Saved" : "Save"}
              </button>
            </div>
            {favoriteError && <p className="error-text">{favoriteError}</p>}
          </div>
        </div>
      </section>

      <section className="details-grid page-shell">
        <div>
          <h2>Summary</h2>
          <p>{details.overview || "No summary is available yet."}</p>
        </div>
        <div>
          <h2>Cast</h2>
          <div className="chip-list">
            {(details.credits?.cast || []).slice(0, 10).map((person) => (
              <span className="chip" key={person.id}>
                {person.name}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h2>Crew</h2>
          <div className="chip-list">
            {(details.credits?.crew || [])
              .filter((person) => ["Director", "Creator", "Writer", "Producer"].includes(person.job))
              .slice(0, 10)
              .map((person) => (
                <span className="chip" key={`${person.id}-${person.job}`}>
                  {person.name} · {person.job}
                </span>
              ))}
          </div>
        </div>
      </section>
      <div className="page-shell">
        <ReviewPanel mediaType={mediaType} tmdbId={Number(tmdbId)} />
      </div>
    </main>
  );
}
