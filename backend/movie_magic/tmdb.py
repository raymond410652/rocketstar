from __future__ import annotations

from typing import Any

import requests
from flask import current_app

from . import mock_data


class TMDbClient:
    def __init__(self) -> None:
        self.session = requests.Session()

    def _request(self, path: str, **params: Any) -> dict[str, Any]:
        api_key = current_app.config.get("TMDB_API_KEY")
        if not api_key:
            raise ValueError("TMDB_API_KEY is not configured.")

        url = f"{current_app.config['TMDB_BASE_URL'].rstrip('/')}/{path.lstrip('/')}"
        response = self.session.get(
            url,
            params={
                "api_key": api_key,
                "language": "en-US",
                **{key: value for key, value in params.items() if value not in ("", None)},
            },
            timeout=15,
        )
        response.raise_for_status()
        return response.json()

    def get_home_sections(self) -> dict[str, Any]:
        if not current_app.config.get("TMDB_API_KEY"):
            return mock_data.get_home_sections()

        return {
            "trending": self._request("trending/all/day").get("results", []),
            "popular_movies": self._request("movie/popular").get("results", []),
            "popular_tv": self._request("tv/popular").get("results", []),
            "upcoming_movies": self._request("movie/upcoming").get("results", []),
        }

    def get_genres(self) -> dict[str, Any]:
        if not current_app.config.get("TMDB_API_KEY"):
            return mock_data.GENRES

        return {
            "movie": self._request("genre/movie/list").get("genres", []),
            "tv": self._request("genre/tv/list").get("genres", []),
        }

    def search(self, query: str, media_type: str, genre: str | None, year: str | None):
        if not current_app.config.get("TMDB_API_KEY"):
            return mock_data.search(query, media_type, genre, year)

        if media_type == "all" and query:
            results = self._request("search/multi", query=query).get("results", [])
            return self._filter_search_results(results, genre, year)

        if query:
            endpoint = f"search/{media_type}"
            params = {"query": query}
            if media_type == "movie" and year:
                params["primary_release_year"] = year
            if media_type == "tv" and year:
                params["first_air_date_year"] = year
            results = self._request(endpoint, **params).get("results", [])
        else:
            endpoints = ["movie", "tv"] if media_type == "all" else [media_type]
            results = []
            for kind in endpoints:
                params = {"with_genres": genre}
                if kind == "movie" and year:
                    params["primary_release_year"] = year
                if kind == "tv" and year:
                    params["first_air_date_year"] = year
                discovered = self._request(f"discover/{kind}", **params).get("results", [])
                for item in discovered:
                    item["media_type"] = kind
                results.extend(discovered)

        filtered = self._filter_search_results(results, genre, year)
        return filtered

    def get_details(self, media_type: str, tmdb_id: int):
        if not current_app.config.get("TMDB_API_KEY"):
            details = mock_data.details(media_type, tmdb_id)
            if details is None:
                raise ValueError("Sample item not found.")
            return details

        return self._request(
            f"{media_type}/{tmdb_id}",
            append_to_response="credits,videos,similar",
        )

    @staticmethod
    def _filter_search_results(results, genre: str | None, year: str | None):
        filtered = []
        for item in results:
            item_media_type = item.get("media_type")
            if item_media_type not in {"movie", "tv"}:
                continue

            if genre:
                genre_ids = {str(genre_id) for genre_id in item.get("genre_ids", [])}
                if genre not in genre_ids:
                    continue

            if year:
                date_value = item.get("release_date") or item.get("first_air_date") or ""
                if not date_value.startswith(str(year)):
                    continue

            filtered.append(item)
        return filtered


tmdb_client = TMDbClient()
