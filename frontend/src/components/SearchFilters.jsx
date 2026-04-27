import { Calendar, Clapperboard, Search } from "lucide-react";

export default function SearchFilters({ filters, genres, onChange, onSubmit }) {
  return (
    <form className="search-panel" onSubmit={onSubmit}>
      <label className="field wide-field">
        <span>Title</span>
        <div className="input-shell">
          <Search size={18} />
          <input
            value={filters.query}
            onChange={(event) => onChange({ ...filters, query: event.target.value })}
            placeholder="Search movies or shows"
          />
        </div>
      </label>
      <label className="field">
        <span>Type</span>
        <div className="input-shell">
          <Clapperboard size={18} />
          <select
            value={filters.media_type}
            onChange={(event) => onChange({ ...filters, media_type: event.target.value })}
          >
            <option value="all">All</option>
            <option value="movie">Movies</option>
            <option value="tv">TV Shows</option>
          </select>
        </div>
      </label>
      <label className="field">
        <span>Genre</span>
        <select
          value={filters.genre}
          onChange={(event) => onChange({ ...filters, genre: event.target.value })}
        >
          <option value="">Any genre</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field compact-field">
        <span>Year</span>
        <div className="input-shell">
          <Calendar size={18} />
          <input
            value={filters.year}
            onChange={(event) => onChange({ ...filters, year: event.target.value })}
            placeholder="2026"
            inputMode="numeric"
            maxLength={4}
          />
        </div>
      </label>
      <button className="primary-button" type="submit">
        Search
      </button>
    </form>
  );
}
