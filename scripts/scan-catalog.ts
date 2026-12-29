import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.cwd(), "catalog");
const required = ["name", "slug", "type", "version", "description", "category", "compatibility"] as const;

type Manifest = Record<string, unknown>;

async function walk(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const found: string[] = [];
  for (const entry of entries) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await walk(full));
    else if (entry.name === "manifest.json") found.push(full);
  }
  return found;
}

const files = await walk(root);
const seen = new Set<string>();
let failures = 0;
for (const file of files) {
  try {
    const manifest = JSON.parse(await readFile(file, "utf8")) as Manifest;
    const missing = required.filter(key => manifest[key] === undefined || manifest[key] === null || manifest[key] === "");
    const expectedType = file.includes(`${path.sep}skills${path.sep}`) ? "skill" : file.includes(`${path.sep}plugins${path.sep}`) ? "plugin" : null;
    if (missing.length) throw new Error(`missing fields: ${missing.join(", ")}`);
    if (manifest.type !== "skill" && manifest.type !== "plugin") throw new Error("type must be 'skill' or 'plugin'");
    if (expectedType && manifest.type !== expectedType) throw new Error(`type does not match folder (${expectedType})`);
    if (typeof manifest.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(manifest.slug)) throw new Error("slug must be lowercase kebab-case");
    if (seen.has(manifest.slug)) throw new Error(`duplicate slug: ${manifest.slug}`);
    seen.add(manifest.slug);
    if (!Array.isArray(manifest.compatibility)) throw new Error("compatibility must be an array");
    console.log(`OK   ${manifest.type}/${manifest.slug}`);
  } catch (error) {
    failures++;
    console.error(`FAIL ${path.relative(root, file)}: ${error instanceof Error ? error.message : "invalid manifest"}`);
  }
}
console.log(`\nScanned ${files.length} manifest(s): ${files.length - failures} valid, ${failures} failed.`);
if (failures) process.exitCode = 1;
