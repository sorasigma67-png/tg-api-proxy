const http = require("node:http");
const https = require("node:https");

const PORT = process.env.PORT || 3000;

http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/health") {
    res.writeHead(200, { "content-type": "text/plain" });
    return res.end("ok");
  }
  const headers = { ...req.headers, host: "api.telegram.org" };
  const upstream = https.request(
    { hostname: "api.telegram.org", port: 443, path: req.url, method: req.method, headers },
    (upRes) => {
      res.writeHead(upRes.statusCode || 502, upRes.headers);
      upRes.pipe(res);
    },
  );
  upstream.on("error", (err) => {
    if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain" });
    res.end(err.message);
  });
  req.pipe(upstream);
}).listen(PORT, () => console.log("listening on", PORT));
