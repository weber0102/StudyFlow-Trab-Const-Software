export const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(
  /\/$/,
  "",
);

export class ApiError extends Error {
  constructor(message, status = null, field = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.field = field;
  }
}

const request = async (path, { signal, ...options } = {}) => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(abort, /^https:\/\//.test(API_URL) ? 90000 : 12000);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      ...options,
      signal: controller.signal,
    });
    if (response.status === 204) return null;
    const body = await response.json().catch(() => null);
    if (!response.ok)
      throw new ApiError(
        body?.mensagem ||
          `Não foi possível concluir a operação (HTTP ${response.status}).`,
        response.status,
        body?.campo,
      );
    if (body === null)
      throw new ApiError(
        "O servidor enviou uma resposta em formato inesperado.",
      );
    return body;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      "Não foi possível comunicar com o servidor. Verifique a conexão e tente novamente.",
    );
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
};

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const idPath = (resource, id) => `/${resource}/${encodeURIComponent(id)}`;

export const tasksApi = {
  list: (signal) => request("/tarefas", { signal }),
  get: (id, signal) => request(idPath("tarefas", id), { signal }),
  create: (body) => request("/tarefas", json("POST", body)),
  update: (id, body) => request(idPath("tarefas", id), json("PATCH", body)),
  remove: (id) => request(idPath("tarefas", id), { method: "DELETE" }),
};
export const subjectsApi = {
  list: (signal) => request("/materias", { signal }),
  create: (name) => request("/materias", json("POST", { name })),
  update: (id, name) =>
    request(idPath("materias", id), json("PATCH", { name })),
  remove: (id) => request(idPath("materias", id), { method: "DELETE" }),
};
export const studyApi = {
  recommendations: (signal) => request("/recomendacoes", { signal }),
  history: (signal) => request("/checkins", { signal }),
  checkin: (body) => request("/checkins", json("POST", body)),
};
