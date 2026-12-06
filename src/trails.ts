import { readFileSync } from "node:fs";
import { distanceKm, elevationGainM, pathLengthKm, roundKm, type Point } from "./geo.js";

export type Difficulty = "easy" | "moderate" | "hard";

export interface Trail {
  id: string;
  name: string;
  park: string;
  difficulty: Difficulty;
  /** The trailhead, where the route starts. */
  start: Point;
  /** The route, start to end. */
  route: Point[];
}

/** What the API returns for a trail: its route is summarized, not sent whole. */
export interface TrailSummary {
  id: string;
  name: string;
  park: string;
  difficulty: Difficulty;
  start: Point;
  lengthKm: number;
  /** Total climb, or null when the route has no elevations. */
  gainM: number | null;
}

let trails: Trail[] | undefined;

export function loadTrails(path = new URL("../data/trails.json", import.meta.url)): Trail[] {
  trails ??= JSON.parse(readFileSync(path, "utf8")) as Trail[];
  return trails;
}

export function summarize(trail: Trail): TrailSummary {
  return {
    id: trail.id,
    name: trail.name,
    park: trail.park,
    difficulty: trail.difficulty,
    start: trail.start,
    lengthKm: roundKm(pathLengthKm(trail.route)),
    gainM: trail.route.some((point) => point.ele !== undefined) ? elevationGainM(trail.route) : null,
  };
}

export function findTrail(id: string): Trail | undefined {
  return loadTrails().find((trail) => trail.id === id);
}

/** Trails whose trailhead is within `radiusKm` of `point`, nearest first. */
export function trailsNear(point: Point, radiusKm: number): Trail[] {
  return loadTrails()
    .map((trail) => ({ trail, km: distanceKm(point, trail.start) }))
    .filter(({ km }) => km <= radiusKm)
    .sort((a, b) => a.km - b.km)
    .map(({ trail }) => trail);
}
