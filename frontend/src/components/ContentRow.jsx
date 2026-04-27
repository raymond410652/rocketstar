import MovieCard from "./MovieCard.jsx";

export default function ContentRow({ title, items = [], favoriteIds, onToggleFavorite }) {
  const mediaItems = items.filter((item) => {
    if (item.media_type) {
      return item.media_type === "movie" || item.media_type === "tv";
    }
    return Boolean(item.title || item.name);
  });

  if (!mediaItems.length) return null;

  return (
    <section className="content-row">
      <div className="section-heading">
        <h2>{title}</h2>
      </div>
      <div className="horizontal-grid">
        {mediaItems.slice(0, 14).map((item) => (
          <MovieCard
            key={`${item.media_type || item.first_air_date || item.release_date}-${item.id}`}
            item={item}
            favoriteIds={favoriteIds}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </section>
  );
}
