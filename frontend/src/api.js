const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

async function request(path, options = {}, getToken) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (getToken) {
    const token = await getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

export const api = {
  health: () => request("/health"),
  home: () => request("/home"),
  genres: () => request("/genres"),
  search: (params) => request(`/search?${new URLSearchParams(params)}`),
  details: (mediaType, tmdbId) => request(`/details/${mediaType}/${tmdbId}`),
  reviews: (mediaType, tmdbId) => request(`/reviews/${mediaType}/${tmdbId}`),
  saveReview: (mediaType, tmdbId, payload, getToken) =>
    request(
      `/reviews/${mediaType}/${tmdbId}`,
      { method: "POST", body: JSON.stringify(payload) },
      getToken
    ),
  deleteReview: (reviewId, getToken) =>
    request(`/reviews/${reviewId}`, { method: "DELETE" }, getToken),
  favorites: (getToken) => request("/favorites", {}, getToken),
  addFavorite: (payload, getToken) =>
    request("/favorites", { method: "POST", body: JSON.stringify(payload) }, getToken),
  removeFavorite: (mediaType, tmdbId, getToken) =>
    request(`/favorites/${mediaType}/${tmdbId}`, { method: "DELETE" }, getToken),
  profile: (getToken) => request("/profile", {}, getToken),
  updateProfile: (payload, getToken) =>
    request("/profile", { method: "PUT", body: JSON.stringify(payload) }, getToken)
};

export function imageUrl(path, size = "w500") {
  if (!path) return "/poster-placeholder.svg";
  const base = import.meta.env.VITE_TMDB_IMAGE_BASE || "https://image.tmdb.org/t/p";
  return `${base}/${size}${path}`;
}
