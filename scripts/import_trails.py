"""Builds data/trails.json from the park service's trail export.

    python3 scripts/import_trails.py exports/trails.csv > data/trails.json

The export has one row per route point: trail_id, name, park, difficulty,
seq, lat, lon and, since the 2026 export, ele in metres (blank when the
survey has none). Points are ordered by seq within each trail.
"""

import csv
import json
import sys
from collections import defaultdict

DIFFICULTIES = {"E": "easy", "M": "moderate", "H": "hard"}


def point(row):
    """One route point; ele only when the export has it."""
    out = {"lat": float(row["lat"]), "lon": float(row["lon"])}
    ele = (row.get("ele") or "").strip()
    if ele:
        out["ele"] = round(float(ele), 1)
    return out


def read_points(path):
    trails = {}
    routes = defaultdict(list)
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            trail_id = row["trail_id"].strip()
            trails.setdefault(
                trail_id,
                {
                    "id": trail_id,
                    "name": row["name"].strip(),
                    "park": row["park"].strip(),
                    "difficulty": DIFFICULTIES[row["difficulty"].strip()],
                },
            )
            routes[trail_id].append((int(row["seq"]), point(row)))
    return trails, routes


def build(path):
    trails, routes = read_points(path)
    out = []
    for trail_id, trail in sorted(trails.items()):
        route = [point for _, point in sorted(routes[trail_id], key=lambda p: p[0])]
        if len(route) < 2:
            print(f"skipping {trail_id}: fewer than two points", file=sys.stderr)
            continue
        out.append({**trail, "start": route[0], "route": route})
    return out


if __name__ == "__main__":
    json.dump(build(sys.argv[1]), sys.stdout, indent=2)
    sys.stdout.write("\n")
