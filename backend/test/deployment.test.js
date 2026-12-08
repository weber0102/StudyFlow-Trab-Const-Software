import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/database/connection.js";

test("hospedagem gratuita sem DATABASE_URL recusa iniciar e não cria SQLite efêmero", () => {
  const directory = mkdtempSync(join(tmpdir(), "studyflow-no-fallback-"));
  const filename = join(directory, "unexpected.sqlite");
  try {
    const env = { ...process.env, REQUIRE_EXTERNAL_DATABASE: "true", DATABASE_PATH: filename };
    delete env.DATABASE_URL;
    const result = spawnSync(process.execPath, ["src/server.js"], { env, encoding: "utf8", timeout: 10000 });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Não foi possível preparar o banco/);
    assert.equal(existsSync(filename), false);
  } finally {
    if (basename(directory).startsWith("studyflow-no-fallback-")) rmSync(directory, { recursive: true, force: true });
  }
});

test("falhas PostgreSQL são convertidas em erros HTTP sem expor SQL ou credenciais", async (context) => {
  const database = openDatabase({ filename: ":memory:" });
  let failure;
  const server = createApp({ database, repositories: { tasks: { list: async () => { throw failure; } } } }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  context.after(() => { server.closeAllConnections(); return new Promise((resolve) => server.close(() => { database.close(); resolve(); })); });
  for (const [code, status] of [["23505",409],["23503",409],["23514",400],["08006",503],["57P01",503],["ECONNRESET",503]]) {
    failure = Object.assign(new Error("detalhe SQL privado"), { code });
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/tarefas`);
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /detalhe SQL privado/);
  }
});
