/**
 * Runs a real MongoDB on this machine, for development without an Atlas account.
 * Data is kept in .data/ between runs. Production uses Atlas.
 */
import { mkdirSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server-core";

async function main() {
  mkdirSync(".data/db", { recursive: true });
  const server = await MongoMemoryServer.create({
    instance: { port: 27018, ip: "127.0.0.1", dbPath: ".data/db", storageEngine: "wiredTiger" },
  });
  console.log("MongoDB is running. Use this in .env.local:");
  console.log("MONGODB_URI=mongodb://127.0.0.1:27018/devcommunity");
  console.log("Press Ctrl+C to stop.");
  process.on("SIGINT", async () => {
    await server.stop({ doCleanup: false });
    process.exit(0);
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
