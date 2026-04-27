import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import MovieCard from "../components/MovieCard.jsx";
import SearchFilters from "../components/SearchFilters.jsx";
import { useFavorites } from "../hooks/useFavorites.js";

const defaultFilters = {
  query: "",
  media_type: "all",
  genre: "",
  year: ""
};

export default function SearchPage() {
  const [filters, setFilters] = useState(defaultFilters);
  const [genres, setGenres] = useState({ movie: [], tv: [] });
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("Search by title, genre, or release year.");
  const { favoriteIds, toggleFavorite, error: favoriteError } = useFavorites();

  const combinedGenres = useMemo(() => {
    const map = new Map();
    [...genres.movie, ...genres.tv].forEach((genre) => map.set(genre.id, genre));
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [genres]);

  useEffect(() => {
    api
      .genres()
      .then(setGenres)
      .catch((err) => setStatus(err.message));
  }, []);

  async function runSearch(event) {
    event?.preventDefault();
    setStatus("Searching...");
    try {
      const data = await api.search(filters);
      setResults(data.results || []);
      setStatus(data.results?.length ? `${data.results.length} results found.` : "No results found.");
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <main className="page-shell">
      <div className="page-title">
        <p className="eyebrow">Find something specific</p>
        <h1>Search the TMDb catalog</h1>
      </div>
      <SearchFilters
        filters={filters}
        genres={combinedGenres}
        onChange={setFilters}
        onSubmit={runSearch}
      />
      {(status || favoriteError) && <p className="notice">{favoriteError || status}</p>}
      <section className="result-grid">
        {results.map((item) => (
          <MovieCard
            key={`${item.media_type || filters.media_type}-${item.id}`}
            item={item}
            favoriteIds={favoriteIds}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </section>
    </main>
  );
}
