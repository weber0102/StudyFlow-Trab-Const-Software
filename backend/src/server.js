import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
const allowedOrigins = [
  process.env.CORS_ORIGINS || "",
  process.env.RENDER_EXTERNAL_URL || "",
]
  .join(",")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
let app;
try {
  if (process.env.DATABASE_URL) {
    const { openPostgres } = await import("./database/postgres.js");
    const { createPostgresRepositories } =
      await import("./repositories/postgres.repositories.js");
    const database = await openPostgres(process.env.DATABASE_URL);
    app = createApp({
      allowedOrigins,
      database,
      repositories: createPostgresRepositories(database),
    });
  } else {
    if (process.env.REQUIRE_EXTERNAL_DATABASE === "true")
      throw new Error(
        "DATABASE_URL não foi configurada; o servidor não usará SQLite efêmero.",
      );
    app = createApp({ allowedOrigins });
  }
} catch (error) {
  console.error(
    "Não foi possível preparar o banco. Confira DATABASE_URL ou DATABASE_PATH e as permissões.",
  );
  console.error(error.code || "CONFIGURACAO_OU_CONEXAO_INVALIDA");
  process.exit(1);
}
const server = app.listen(port, host, () => {
  console.info(
    `StudyFlow disponível em http://${host}:${server.address().port}`,
  );
  console.info(
    `Armazenamento persistente: ${app.locals.database.kind || "sqlite"}.`,
  );
});
let closing = false;
const shutdown = () => {
  if (closing) return;
  closing = true;
  server.close(() => app.locals.database.close());
  server.closeIdleConnections();
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
server.on("error", (error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? "A porta já está em uso. Configure PORT com outra porta."
      : "Não foi possível iniciar o servidor.",
  );
  app.locals.database.close();
  process.exitCode = 1;
});
