import { execSync } from "node:child_process";

function run(command) {
  execSync(command, { stdio: "inherit" });
}

run("npx prisma generate");

if (process.env.VERCEL === "1" && process.env.DATABASE_URL) {
  console.log("Vercel environment detected: syncing Prisma schema with database...");
  run("npx prisma db push --accept-data-loss=false");
}

run("npx next build");
