import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import ContentRow from "../components/ContentRow.jsx";
import { useFavorites } from "../hooks/useFavorites.js";

export default function HomePage() {
  const [sections, setSections] = useState(null);
  const [error, setError] = useState("");
  const { favoriteIds, toggleFavorite, error: favoritesError } = useFavorites();

  useEffect(() => {
    api
      .home()
      .then(setSections)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <main className="page-shell">
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">Browse, collect, review</p>
          <h1>Movie Magic</h1>
          <p>
            Discover movies and TV shows, save the ones you care about, and keep
            your own review history in one place.
          </p>
          <Link className="primary-button" to="/search">
            <Sparkles size={18} />
            Start searching
          </Link>
        </div>
      </section>

      {(error || favoritesError) && (
        <p className="error-text">
          {error || favoritesError} Check your `.env` files if the API is not configured yet.
        </p>
      )}

      {!sections && !error && <p className="muted">Loading movie magic...</p>}
      {sections && (
        <>
          <ContentRow
            title="Trending Today"
            items={sections.trending}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
          <ContentRow
            title="Popular Movies"
            items={sections.popular_movies}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
          <ContentRow
            title="Popular TV Shows"
            items={sections.popular_tv}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
          <ContentRow
            title="Upcoming Releases"
            items={sections.upcoming_movies}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
        </>
      )}
    </main>
  );
}
