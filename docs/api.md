# Trailhead API

All responses are JSON. Errors have an `error` code and, for `bad_request`, a `message`.

## Trails

### `GET /trails`

Every trail, as summaries. With `lat` and `lon`, only trails whose trailhead is within `radiusKm` (default 25) of that point, nearest first.

```json
[{ "id": "eagle-ridge", "name": "Eagle Ridge Loop", "park": "Cedar Hills", "difficulty": "moderate", "start": { "lat": 45.51, "lon": -122.71 }, "lengthKm": 6.4, "gainM": 312 }]
```

`gainM` is the total climb in metres, or `null` for a trail whose route has no elevations.

### `GET /trails/:id`

One trail's summary, or `404 not_found`.

## Conditions

### `GET /trails/:id/conditions`

The ten latest condition reports, newest first.

### `POST /trails/:id/conditions`

Adds a report: `surface` is one of `dry`, `muddy`, `snow`, `ice` or `closed`, and `note` is optional text of up to 280 characters. Answers `201` with the stored report.
