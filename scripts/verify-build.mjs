import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import config from "../vite.config.js";

const root = resolve("dist");
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const files = walk(root);
const routes = config.build.rollupOptions.input;
let checked = 0;
function verify(url, file) {
  if (!url || /^(?:#|[a-z]+:|\/\/)/i.test(url)) return;
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  if (!path) return;
  if (path.startsWith("/"))
    assert.ok(path.startsWith(config.base), `Escapes repository base: ${url}`);
  const target = path.startsWith("/")
    ? join(root, path.slice(config.base.length))
    : resolve(dirname(file), path);
  assert.ok(target.startsWith(root + "/"), `Outside dist: ${url}`);
  assert.ok(
    existsSync(target),
    `${relative(root, file)} references missing ${url}`,
  );
  assert.ok(
    readdirSync(dirname(target)).includes(target.split("/").at(-1)),
    `Case mismatch: ${url}`,
  );
  checked++;
}
assert.equal(files.filter((f) => f.endsWith(".html")).length, 19);
for (const route of routes) {
  const file = join(root, route);
  assert.ok(existsSync(file), `Missing entry ${route}`);
  for (const [, url] of readFileSync(file, "utf8").matchAll(
    /\b(?:src|href|poster)="([^"]+)"/g,
  ))
    verify(url, file);
}
for (const file of files.filter((f) => f.endsWith(".css"))) {
  for (const [, url] of readFileSync(file, "utf8").matchAll(
    /url\(["']?([^"')]+)["']?\)/g,
  ))
    verify(url, file);
}
for (const file of files.filter((f) => f.endsWith(".js"))) {
  for (const [url] of readFileSync(file, "utf8").matchAll(
    /\/orvea-luxury-jewelry\/assets\/[^"'`\s)]+\.(?:webp|jpg|JPG|png|svg|mp4)/g,
  ))
    verify(url, file);
}
assert.ok(!files.some((f) => /\/(?:server|\.openai)\//.test(f)));
assert.ok(!files.some((f) => f.endsWith(".png")), "Unused master PNG shipped");
console.log(
  JSON.stringify(
    {
      routes: routes.length,
      localReferences: checked,
      missing: 0,
      files: files.length,
      bytes: files.reduce((sum, f) => sum + statSync(f).size, 0),
      base: config.base,
    },
    null,
    2,
  ),
);
