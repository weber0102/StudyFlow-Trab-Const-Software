const origin = "https://weber0102.github.io";
const configured = process.env.VITE_API_URL?.trim();
if (!configured)
  throw new Error(
    "Configure a variável de repositório VITE_API_URL com a API HTTPS publicada, terminada em /api.",
  );
const base = new URL(configured);
if (
  base.protocol !== "https:" ||
  base.username ||
  base.password ||
  base.search ||
  base.hash ||
  !/\/api\/?$/.test(base.pathname)
) {
  throw new Error(
    "VITE_API_URL deve ser uma URL HTTPS sem credenciais, query ou fragmento, com caminho terminado em /api.",
  );
}
const url = base.href.replace(/\/$/, "");
for (const path of ["health", "materias", "tarefas"]) {
  const response = await fetch(`${url}/${path}`, {
    headers: { Origin: origin },
    signal: AbortSignal.timeout(path === "health" ? 90000 : 20000),
  });
  if (!response.ok)
    throw new Error(`A API respondeu HTTP ${response.status} em /${path}.`);
  if (response.headers.get("access-control-allow-origin") !== origin)
    throw new Error("A API não liberou a origem do GitHub Pages no CORS.");
  const body = await response.json();
  if (
    path === "health"
      ? body.status !== "ok" || !["sqlite", "postgresql"].includes(body.database)
      : !Array.isArray(body)
  )
    throw new Error(`Resposta inesperada em /${path}.`);
  console.info(`API verificada: GET /${path} = 200, CORS correto.`);
}
