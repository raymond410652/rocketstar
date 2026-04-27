GENRES = {
    "movie": [
        {"id": 12, "name": "Adventure"},
        {"id": 18, "name": "Drama"},
        {"id": 28, "name": "Action"},
        {"id": 35, "name": "Comedy"},
        {"id": 878, "name": "Science Fiction"},
    ],
    "tv": [
        {"id": 18, "name": "Drama"},
        {"id": 35, "name": "Comedy"},
        {"id": 80, "name": "Crime"},
        {"id": 10765, "name": "Sci-Fi & Fantasy"},
    ],
}

MOCK_ITEMS = [
    {
        "id": 101,
        "media_type": "movie",
        "title": "Neon Horizon",
        "overview": "A young pilot discovers a city hidden above the clouds.",
        "release_date": "2026-07-18",
        "genre_ids": [12, 878],
        "poster_path": None,
        "backdrop_path": None,
        "vote_average": 8.4,
    },
    {
        "id": 102,
        "media_type": "movie",
        "title": "The Last Marquee",
        "overview": "A family fights to save their neighborhood movie theater.",
        "release_date": "2025-11-03",
        "genre_ids": [18, 35],
        "poster_path": None,
        "backdrop_path": None,
        "vote_average": 7.8,
    },
    {
        "id": 201,
        "media_type": "tv",
        "name": "Midnight Signals",
        "overview": "Radio hosts uncover a mystery broadcast from the future.",
        "first_air_date": "2026-02-14",
        "genre_ids": [18, 10765],
        "poster_path": None,
        "backdrop_path": None,
        "vote_average": 8.7,
    },
    {
        "id": 202,
        "media_type": "tv",
        "name": "Kitchen Case Files",
        "overview": "A chef and detective solve crimes one recipe at a time.",
        "first_air_date": "2024-09-22",
        "genre_ids": [35, 80],
        "poster_path": None,
        "backdrop_path": None,
        "vote_average": 7.5,
    },
]


def get_home_sections():
    movies = [item for item in MOCK_ITEMS if item["media_type"] == "movie"]
    shows = [item for item in MOCK_ITEMS if item["media_type"] == "tv"]
    return {
        "trending": MOCK_ITEMS,
        "popular_movies": movies,
        "popular_tv": shows,
        "upcoming_movies": movies,
    }


def search(query="", media_type="all", genre=None, year=None):
    query = query.lower().strip()
    results = []
    for item in MOCK_ITEMS:
        item_type = item["media_type"]
        title = (item.get("title") or item.get("name") or "").lower()
        date_value = item.get("release_date") or item.get("first_air_date") or ""
        if media_type != "all" and item_type != media_type:
            continue
        if query and query not in title:
            continue
        if genre and str(genre) not in {str(genre_id) for genre_id in item.get("genre_ids", [])}:
            continue
        if year and not date_value.startswith(str(year)):
            continue
        results.append(item)
    return results


def details(media_type, tmdb_id):
    item = next(
        (
            candidate
            for candidate in MOCK_ITEMS
            if candidate["media_type"] == media_type and candidate["id"] == int(tmdb_id)
        ),
        None,
    )
    if item is None:
        return None

    return {
        **item,
        "tagline": "Sample data mode",
        "runtime": 116 if media_type == "movie" else None,
        "number_of_seasons": 2 if media_type == "tv" else None,
        "credits": {
            "cast": [
                {"id": 1, "name": "Avery Stone"},
                {"id": 2, "name": "Mina Chen"},
                {"id": 3, "name": "Jordan Reyes"},
            ],
            "crew": [
                {"id": 4, "name": "Samira Wells", "job": "Director"},
                {"id": 5, "name": "Theo Grant", "job": "Writer"},
            ],
        },
        "videos": {
            "results": [
                {
                    "site": "YouTube",
                    "type": "Trailer",
                    "key": "dQw4w9WgXcQ",
                }
            ]
        },
        "similar": {"results": search(media_type=media_type)},
    }
