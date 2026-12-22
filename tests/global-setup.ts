import { MongoMemoryServer } from "mongodb-memory-server-core";

/** One throwaway MongoDB for the run. Each test file uses its own database in it. */
export default async function setup() {
  const server = await MongoMemoryServer.create();
  process.env.TEST_MONGODB_URI = server.getUri();
  return async () => {
    await server.stop();
  };
}
