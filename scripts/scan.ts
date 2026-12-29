import { scanAll } from "../src/lib/scanner";

async function main() {
  const t0 = Date.now();
  console.log("Starting scan…");
  const results = await scanAll();
  const totalNew = results.reduce((s, r) => s + r.newJobs, 0);
  const totalUpd = results.reduce((s, r) => s + r.updatedJobs, 0);
  for (const r of results) {
    console.log(
      `  [${r.status.padEnd(7)}] ${r.companyName.padEnd(22)} ${r.source.padEnd(10)} fetched=${r.totalFetched.toString().padStart(4)} new=${r.newJobs.toString().padStart(3)} upd=${r.updatedJobs.toString().padStart(3)} ${r.error ? `err=${r.error}` : ""}`,
    );
  }
  console.log(`\nDone in ${((Date.now() - t0) / 1000).toFixed(1)}s. New: ${totalNew}  Updated: ${totalUpd}`);
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
