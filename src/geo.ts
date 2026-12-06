/** A point on the globe, in degrees, with its elevation in metres when known. */
export interface Point {
  lat: number;
  lon: number;
  ele?: number;
}

const EARTH_RADIUS_KM = 6371;

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** The great-circle distance between two points, in kilometres (haversine). */
export function distanceKm(a: Point, b: Point): number {
  const dLat = radians(b.lat - a.lat);
  const dLon = radians(b.lon - a.lon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** The length of a path through `points`, in kilometres. */
export function pathLengthKm(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += distanceKm(points[i - 1], points[i]);
  }
  return total;
}

/**
 * The total climb along a path, in metres: the sum of every rise, ignoring
 * descents. Rises smaller than `noiseM` are skipped, since GPS elevation jitters
 * by a few metres and would otherwise add up to a climb that isn't there.
 * Points without an elevation are skipped too.
 */
export function elevationGainM(points: Point[], noiseM = 3): number {
  let gain = 0;
  let last: number | undefined;
  for (const point of points) {
    if (point.ele === undefined) continue;
    if (last === undefined) {
      last = point.ele;
      continue;
    }
    const rise = point.ele - last;
    if (rise >= noiseM) {
      gain += rise;
      last = point.ele;
    } else if (rise < 0) {
      last = point.ele;
    }
  }
  return Math.round(gain);
}

/** Rounds a distance for display: one decimal place. */
export function roundKm(km: number): number {
  return Math.round(km * 10) / 10;
}
