# Contributing to Trailhead

Thanks for helping keep trail information accurate.

## Running it

```sh
npm install
npm run dev
npm test
```

Node 22 or later. The trail list loads from `data/trails.json` at the first request.

## Changing the trail data

Don't edit `data/trails.json` by hand. Export the park service's CSV and rebuild it:

```sh
python3 scripts/import_trails.py exports/trails.csv > data/trails.json
```

The importer skips any trail with fewer than two route points and says so on stderr. Commit the regenerated file with the export's date in the message.

## Pull requests

- Keep each PR to one change. A refactor and the feature it enables are two PRs, the second based on the first.
- Add or update a test in `test/` for any change to behaviour.
- Update `docs/api.md` in the same PR when a response changes shape.
- Condition reports are kept in memory for now; don't add persistence without an issue first.

## Reporting a trail problem

Closures and hazards go to the park service, not here: their contact details are on each park's page. Open an issue here only for wrong data in the API.
