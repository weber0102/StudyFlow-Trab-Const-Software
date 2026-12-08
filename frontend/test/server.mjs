import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { createApp } from "../../backend/src/app.js";
import { openDatabase } from "../../backend/src/database/connection.js";
import { seedDatabase } from "../../backend/src/database/seeds/demo.js";

const directory = mkdtempSync(join(tmpdir(), "studyflow-react-e2e-"));
const database = openDatabase({ filename: join(directory, "test.sqlite") });
seedDatabase(database);
const server = createApp({ database }).listen(3108, "127.0.0.1");
let closing = false;
const shutdown = () => {
  if (closing) return;
  closing = true;
  server.close(() => {
    database.close();
    if (basename(directory).startsWith("studyflow-react-e2e-"))
      rmSync(directory, { recursive: true, force: true });
  });
  server.closeAllConnections();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
