// Central MongoDB lifecycle helpers keep connection behavior out of HTTP handlers.
const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri)
    throw new Error(
      "MONGODB_URI is required. Configure it in Backend/.env before starting the API.",
    );
  // strictQuery avoids silently accepting filters for fields that are not in a schema.
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DB || undefined });
  console.log(
    `MongoDB connected${mongoose.connection.name ? ` (${mongoose.connection.name})` : ""}.`,
  );
}
// Disconnect only when a connection has actually been opened.
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
// The health route uses this state without exposing connection credentials.
function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
module.exports = { connectDatabase, disconnectDatabase, isDatabaseConnected };
