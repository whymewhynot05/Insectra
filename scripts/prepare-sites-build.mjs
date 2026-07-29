import { mkdir, readdir, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const distDir = fileURLToPath(new URL("../dist/", import.meta.url));
const clientDir = join(distDir, "client");
const serverDir = join(distDir, "server");

await mkdir(clientDir, { recursive: true });

for (const entry of await readdir(distDir, { withFileTypes: true })) {
  if (entry.name === "client" || entry.name === "server" || entry.name === ".openai") {
    continue;
  }
  await rename(join(distDir, entry.name), join(clientDir, entry.name));
}

await mkdir(serverDir, { recursive: true });
await rm(join(clientDir, "soundfonts", "packs", "muldjord-kit.sf2"), {
  force: true,
});
await rm(join(clientDir, "soundfonts", "generaluser-gs.sf2"), {
  force: true,
});
await writeFile(
  join(serverDir, "index.js"),
  `export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const response = await env.ASSETS.fetch(request);
    if (response.status !== 404) return response;

    const fallbackUrl = new URL("/index.html", request.url);
    return env.ASSETS.fetch(new Request(fallbackUrl, request));
  },
};
`,
);
