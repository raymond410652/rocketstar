import MovieCard from "../components/MovieCard.jsx";
import { useFavorites } from "../hooks/useFavorites.js";

export default function FavoritesPage() {
  const { favorites, favoriteIds, toggleFavorite, error } = useFavorites();

  return (
    <main className="page-shell">
      <div className="page-title">
        <p className="eyebrow">Your watch shelf</p>
        <h1>Favorites</h1>
      </div>
      {error && <p className="error-text">{error}</p>}
      {!favorites.length ? (
        <p className="notice">Your favorites list is empty.</p>
      ) : (
        <section className="result-grid">
          {favorites.map((item) => (
            <MovieCard
              key={`${item.mediaType}-${item.tmdbId}`}
              item={item}
              favoriteIds={favoriteIds}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </section>
      )}
    </main>
  );
}
