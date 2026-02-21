import { httpRouter } from "convex/server";
import { handle, health } from "./mcp";

const http = httpRouter();

http.route({
  path: "/api/mcp/health",
  method: "GET",
  handler: health,
});

http.route({
  path: "/api/mcp",
  method: "POST",
  handler: handle,
});

export default http;
