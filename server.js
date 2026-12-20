const http = require("http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const hostname = "0.0.0.0";
const dev = process.env.NODE_ENV === "development";

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http
    .createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      if (urlPath === "/" || urlPath === "") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        res.end(
          '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/admin"><title>PWA Blox</title></head><body style="background:#060609;color:#fff;font-family:sans-serif"><script>location.replace("/admin");</script></body></html>'
        );
        return;
      }
      handle(req, res);
    })
    .listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}/admin`);
    });
});
