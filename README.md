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

The trail list in `data/trails.json` is built from a park service CSV by `scripts/import_trails.py`. See `docs/api.md` for the full API.
