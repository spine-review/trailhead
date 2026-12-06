# Trailhead API

All responses are JSON. Errors have an `error` code and, for `bad_request`, a `message`.

## Rate limits

Each client may make 60 requests a minute (`RATE_LIMIT` and `RATE_WINDOW_SECONDS` change it). A client is its `X-API-Key` header when it sends one, and otherwise its address. Past the limit, requests get `429 rate_limited` until the minute is up. Keys listed in `UNLIMITED_KEYS`, such as `key:healthcheck`, are never limited.

Every limited response says where the client stands:

| Header | Meaning |
| --- | --- |
| `RateLimit-Limit` | Requests allowed per window |
| `RateLimit-Remaining` | Requests left in this window |
| `RateLimit-Reset` | Seconds until the window resets |
| `Retry-After` | On a 429 only: seconds to wait before trying again |

## Trails

### `GET /trails`

Every trail, as summaries. With `lat` and `lon`, only trails whose trailhead is within `radiusKm` (default 25) of that point, nearest first.

```json
[{ "id": "eagle-ridge", "name": "Eagle Ridge Loop", "park": "Cedar Hills", "difficulty": "moderate", "start": { "lat": 45.51, "lon": -122.71 }, "lengthKm": 6.4 }]
```

### `GET /trails/:id`

One trail's summary, or `404 not_found`.

## Conditions

### `GET /trails/:id/conditions`

The ten latest condition reports, newest first.

### `POST /trails/:id/conditions`

Adds a report: `surface` is one of `dry`, `muddy`, `snow`, `ice` or `closed`, and `note` is optional text of up to 280 characters. Answers `201` with the stored report.
