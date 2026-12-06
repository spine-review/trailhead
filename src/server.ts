import { createServer } from "node:http";
import { addReport, InvalidReport, recentReports } from "./conditions.js";
import { badRequest, json, notFound, readJson } from "./http.js";
import { findTrail, loadTrails, summarize, trailsNear } from "./trails.js";

const PORT = Number(process.env.PORT ?? 3000);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const parts = url.pathname.split("/").filter(Boolean);

  if (req.method === "GET" && url.pathname === "/trails") {
    const lat = url.searchParams.get("lat");
    const lon = url.searchParams.get("lon");
    if (lat !== null && lon !== null) {
      const radiusKm = Number(url.searchParams.get("radiusKm") ?? 25);
      const near = trailsNear({ lat: Number(lat), lon: Number(lon) }, radiusKm);
      return json(res, 200, near.map(summarize));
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
