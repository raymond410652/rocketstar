import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";

export function useFavorites() {
  const { user, getToken } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState("");

  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => `${item.mediaType}:${item.tmdbId}`)),
    [favorites]
  );

  const loadFavorites = useCallback(async () => {
    if (!user) {
      setFavorites([]);
      return;
    }
    try {
      const data = await api.favorites(getToken);
      setFavorites(data.favorites);
    } catch (err) {
      setError(err.message);
    }
  }, [getToken, user]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const toggleFavorite = useCallback(
    async (item) => {
      if (!user) {
        setError("Please sign in to save favorites.");
        return;
      }

      const key = `${item.mediaType}:${item.tmdbId}`;
      try {
        if (favoriteIds.has(key)) {
          await api.removeFavorite(item.mediaType, item.tmdbId, getToken);
        } else {
          await api.addFavorite(item, getToken);
        }
        await loadFavorites();
      } catch (err) {
        setError(err.message);
      }
    },
    [favoriteIds, getToken, loadFavorites, user]
  );

  return { favorites, favoriteIds, toggleFavorite, reloadFavorites: loadFavorites, error };
}
