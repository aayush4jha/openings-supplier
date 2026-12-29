// Long-running scheduler. Run with `npm run cron`.
// Uses node-cron with IST times to satisfy the 3:00 / 9:00 / 15:00 / 21:00 schedule.
import cron from "node-cron";
import { scanAll } from "../src/lib/scanner";

async function runOnce(label: string) {
  const t0 = Date.now();
  console.log(`[${new Date().toISOString()}] (${label}) scan started`);
  const results = await scanAll();
  const n = results.reduce((s, r) => s + r.newJobs, 0);
  const u = results.reduce((s, r) => s + r.updatedJobs, 0);
  console.log(`[${new Date().toISOString()}] (${label}) scan finished in ${((Date.now() - t0) / 1000).toFixed(1)}s — new=${n} updated=${u}`);
}

// cron tz option supports Asia/Kolkata (IST).
const schedules = ["0 3 * * *", "0 9 * * *", "0 15 * * *", "0 21 * * *"];
for (const s of schedules) {
  cron.schedule(s, () => { runOnce(s).catch((e) => console.error(e)); }, { timezone: "Asia/Kolkata" });
}

console.log("Scheduler up. Will scan at 03:00, 09:00, 15:00, 21:00 IST.");
runOnce("boot").catch((e) => console.error(e));
