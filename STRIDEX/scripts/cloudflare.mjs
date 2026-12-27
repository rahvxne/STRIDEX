// Use only a dedicated Cloudflare D1 database. This script never modifies
// the private site's hosting manifest or the default local D1 configuration.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const [mode, databaseId] = process.argv.slice(2);
const preview = mode === "check";
if (!preview && (mode !== "deploy" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(databaseId || "") || /^0{8}-0000-4000-8000-0{12}$/.test(databaseId))) {
  console.error("Run npm run cf:deploy -- YOUR_DATABASE_ID with the UUID for stridex-db.");
  process.exit(1);
}
function run(...args) {
  const result = spawnSync(process.execPath, args, {stdio:"inherit"});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
if (!preview) run("./scripts/run-framework.mjs","build");
const config = JSON.parse(readFileSync("dist/server/wrangler.json","utf8"));
if (config.main !== "index.js" || !config.assets?.directory) {
  throw new Error("Missing the server or static assets. Run npm run build first.");
}
const configFile = "dist/server/wrangler.stridex.json";
config.name = config.topLevelName = "stridex";
config.workers_dev = true;
config.vars = { ...config.vars, STRIDEX_HOST:"cloudflare" };
config.d1_databases = [{
  binding:"DB", database_name:"stridex-db",
  database_id:preview?"00000000-0000-4000-8000-000000000000":databaseId,
  migrations_dir:"../../drizzle"
}];
writeFileSync(configFile,JSON.stringify(config,null,2));
const wrangler = (...args) => run("./node_modules/wrangler/bin/wrangler.js",...args,"--config",configFile);
if (preview) {
  wrangler("deploy","--dry-run");
} else {
  console.log("Applying pending migrations to stridex-db in the selected Cloudflare account.");
  wrangler("d1","migrations","apply","DB","--remote");
  wrangler("deploy");
}
