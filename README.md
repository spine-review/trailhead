# Trailhead

A small HTTP API for searching hiking trails and reading the latest trail conditions.

```sh
npm install
npm run dev        # http://localhost:3000
npm test
```

- `GET /trails`: every trail, or those near a point with `?lat=…&lon=…&radiusKm=…`
- `GET /trails/:id`: one trail
- `GET /trails/:id/conditions`: recent condition reports for a trail
- `POST /trails/:id/conditions`: add a report

The trail list in `data/trails.json` is built from a park service CSV by `scripts/import_trails.py`. See `docs/api.md` for the full API, and `CONTRIBUTING.md` before opening a pull request.

## Example

```sh
curl 'http://localhost:3000/trails?lat=45.51&lon=-122.71&radiusKm=5'
```

```json
[
  { "id": "eagle-ridge", "name": "Eagle Ridge Loop", "park": "Cedar Hills", "difficulty": "moderate", "lengthKm": 6.4 },
  { "id": "fern-creek", "name": "Fern Creek Trail", "park": "Cedar Hills", "difficulty": "easy", "lengthKm": 2.1 }
]
```

Reports are free text from hikers, so treat a single "closed" with care: check the park's own page before turning back.
