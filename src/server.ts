import { createServer } from "node:http";
import { addReport, InvalidReport, recentReports } from "./conditions.js";
import { badRequest, json, notFound, readJson } from "./http.js";
import { findTrail, loadTrails, summarize, trailsNear } from "./trails.js";

const PORT = Number(process.env.PORT ?? 3000);

/**
 * A query parameter as a coordinate. Number("") is 0 and Number("abc") is NaN,
 * which used to search from the Gulf of Guinea or match nothing, with a 200.
 */
function coordinate(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const parts = url.pathname.split("/").filter(Boolean);

  if (req.method === "GET" && url.pathname === "/trails") {
    const lat = url.searchParams.get("lat");
    const lon = url.searchParams.get("lon");
    if (lat !== null || lon !== null) {
      const point = { lat: coordinate(lat), lon: coordinate(lon) };
      const radiusKm = Number(url.searchParams.get("radiusKm") ?? 25);
      if (point.lat === undefined || point.lon === undefined) {
        return badRequest(res, "lat and lon must both be numbers");
      }
      const from = { lat: point.lat, lon: point.lon };
      if (Math.abs(from.lat) > 90 || Math.abs(from.lon) > 180) {
        return badRequest(res, "lat must be within ±90 and lon within ±180");
      }
      if (!(radiusKm > 0 && radiusKm <= 200)) {
        return badRequest(res, "radiusKm must be more than 0 and at most 200");
      }
      return json(res, 200, trailsNear(from, radiusKm).map(summarize));
    }
    return json(res, 200, loadTrails().map(summarize));
  }

  if (parts[0] === "trails" && parts[1]) {
    const trail = findTrail(parts[1]);
    if (!trail) return notFound(res);
    if (req.method === "GET" && parts.length === 2) return json(res, 200, summarize(trail));
    if (parts[2] === "conditions" && parts.length === 3) {
      if (req.method === "GET") return json(res, 200, recentReports(trail.id));
      if (req.method === "POST") {
        try {
          return json(res, 201, addReport(trail.id, await readJson(req)));
        } catch (error) {
          if (error instanceof InvalidReport) return badRequest(res, error.message);
          return badRequest(res, "expected a JSON body");
        }
      }
    }
  }

  notFound(res);
});

server.listen(PORT, () => console.log(`trailhead listening on ${PORT}`));
