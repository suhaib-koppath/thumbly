// Load environment settings before importing modules that read the MongoDB configuration.
require("dotenv").config();

const app = require("./app");
const {
  connectDatabase,
  disconnectDatabase,
} = require("./src/config/database");
// const { ensureAdminAccount } = require('./src/services/bootstrapService')

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("PORT must be a valid port number between 1 and 65535.");

async function startServer() {
  // Do not accept API traffic until the database and configured admin account are ready.
  await connectDatabase();
  // await ensureAdminAccount()
  const server = app.listen(port, () =>
    console.log(`Service provider API listening on http://localhost:${port}`),
  );
  let shuttingDown = false;
  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received; shutting down server.`);
    // Close HTTP first so no new requests arrive while MongoDB disconnects.
    server.close(async (error) => {
      if (error) {
        console.error("Could not close HTTP server cleanly.", error);
        process.exitCode = 1;
      }
      try {
        await disconnectDatabase();
      } catch (closeError) {
        console.error("Could not close MongoDB connection.", closeError);
        process.exitCode = 1;
      }
    });
  }
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch(async (error) => {
  console.error("Could not start the service provider API.", error);
  try {
    await disconnectDatabase();
  } catch {}
  process.exitCode = 1;
});
