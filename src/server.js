import http from "node:http";
import { formatDuration } from "./duration.js";
import { describeTotal } from "./total.js";

/** `root` is the checkout the server runs from, so a caller can tell whose code answers. */
export function createServer(root) {
  return http.createServer((request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    if (url.pathname === "/health") return response.end(JSON.stringify({ root, pid: process.pid }));
    if (url.pathname !== "/total" && url.pathname !== "/format") return response.writeHead(404).end("Not found");
    try {
      if (url.pathname === "/total") return response.end(describeTotal(url.searchParams.getAll("d")));
      const s = url.searchParams.get("s");
      // Number alone would read "" as 0, accept "1e3" and round huge input; the rest goes on as text, to be quoted.
      response.end(formatDuration(/^\d+$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : s));
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
      response.writeHead(400).end(error.message);
    }
  });
}

if (process.argv[1] === import.meta.filename) createServer(process.cwd()).listen(4173, "127.0.0.1");
