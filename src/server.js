import http from "node:http";
import { formatDuration } from "./duration.js";
import { averageDuration, countDurations, describeTotal, longestDuration, medianDuration, shortestDuration } from "./total.js";

/** `root` is the checkout the server runs from, so a caller can tell whose code answers. */
export function createServer(root) {
  return http.createServer((request, response) => {
    // A target such as "//" is no URL, and the constructor throwing here would end the process.
    if (!URL.canParse(request.url, "http://127.0.0.1")) return response.writeHead(404).end("Not found");
    const url = new URL(request.url, "http://127.0.0.1");
    if (url.pathname === "/health") return response.end(JSON.stringify({ root, pid: process.pid }));
    if (!["/sum", "/shortest", "/longest", "/count", "/average", "/median", "/format"].includes(url.pathname)) return response.writeHead(404).end("Not found");
    try {
      if (url.pathname === "/sum") {
        return response.end(describeTotal(url.searchParams.getAll("d")));
      }
      if (url.pathname === "/shortest") {
        return response.end(`Shortest: ${formatDuration(shortestDuration(url.searchParams.getAll("d")))}`);
      }
      if (url.pathname === "/longest") {
        return response.end(`Longest: ${formatDuration(longestDuration(url.searchParams.getAll("d")))}`);
      }
      if (url.pathname === "/average") {
        return response.end(`Average: ${formatDuration(averageDuration(url.searchParams.getAll("d")))}`);
      }
      if (url.pathname === "/median") {
        return response.end(`Median: ${formatDuration(medianDuration(url.searchParams.getAll("d")))}`);
      }
      if (url.pathname === "/count") {
        return response.end(`Count: ${countDurations(url.searchParams.getAll("d"))}`);
      }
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
