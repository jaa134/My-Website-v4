import { access, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import sirv from "sirv";

const root = ".output/public";
const port = Number(process.env.PORT || 4173);

await access(root + "/index.html");
const missing = await readFile(root + "/404.html");

// Match the ErrorDocument rule added by publish-production.sh.
const files = sirv(root, {
  onNoMatch(_request, response) {
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    response.end(missing);
  },
});

createServer(files).listen(port, "127.0.0.1", () => {
  console.log(`Serving the static portfolio at http://127.0.0.1:${port}/`);
});
