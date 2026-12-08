import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const evidenceDirectory = resolve("../docs/evidencias/etapa-08");
const capture = async (page, name, fullPage = true) => {
  if (process.env.CAPTURE_EVIDENCE !== "1") return;
  await mkdir(evidenceDirectory, { recursive: true });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
  });
  if (await page.getByRole("dialog").count()) fullPage = false;
  await page.screenshot({ path: resolve(evidenceDirectory, name), fullPage });
};
const future = "2099-12-10";
const fillTask = async (page, title) => {
  await page.getByLabel("Título da tarefa", { exact: true }).fill(title);
  await page.getByLabel("Matéria", { exact: true }).selectOption({ index: 1 });
  await page.getByLabel("Data de entrega", { exact: true }).fill(future);
  await page
    .getByLabel("Descrição", { exact: true })
    .fill("Revisar os conceitos e apresentar a aplicação integrada.");
};
const createFixture = async (request, title) => {
  const subjects = await (await request.get("/api/materias")).json();
  const response = await request.post("/api/tarefas", {
    data: {
      title,
      subjectId: subjects[0].id,
      dueDate: future,
      priority: "media",
    },
  });
  expect(response.status()).toBe(201);
  return response.json();
};

test("jornada completa React → API → SQLite, sem erros no console", async ({
  page,
  request,
}) => {
  const errors = [];
  const operations = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.url().includes("/api/tarefas"))
      operations.push({
        method: response.request().method(),
        status: response.status(),
        path: new URL(response.url()).pathname,
      });
  });
  await page.goto("/#/tarefas");
  await expect(
    page.getByRole("link", { name: "Detalhes", exact: true }).first(),
  ).toBeVisible();
  await capture(page, "01-listagem.png");
  await page
    .getByRole("link", { name: "Detalhes", exact: true })
    .first()
    .click();
  await expect(page.locator(".task-details__name")).toBeVisible();
  await capture(page, "02-detalhes.png");
  await page.getByRole("link", { name: "Nova tarefa", exact: true }).click();
  await page
    .getByRole("button", { name: "Salvar tarefa", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "O título deve ter entre 3 e 100 caracteres.",
  );
  await fillTask(page, "Preparar apresentação final");
  await capture(page, "03-formulario-criacao.png");
  await page
    .getByRole("button", { name: "Salvar tarefa", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Minhas tarefas", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Tarefa cadastrada com sucesso." }),
  ).toBeVisible();
  await page
    .getByLabel("Pesquisar", { exact: true })
    .fill("Preparar apresentação final");
  let row = page
    .getByRole("row")
    .filter({ hasText: "Preparar apresentação final" });
  await expect(row).toBeVisible();
  await capture(page, "04-criacao-sucesso.png");
  const created = (await (await request.get("/api/tarefas")).json()).find(
    (task) => task.title === "Preparar apresentação final",
  );
  expect(created).toBeTruthy();
  await page.reload();
  row = page
    .getByRole("row")
    .filter({ hasText: "Preparar apresentação final" });
  await row.getByRole("link", { name: "Editar", exact: true }).click();
  await expect(
    page.getByLabel("Título da tarefa", { exact: true }),
  ).toHaveValue("Preparar apresentação final");
  await page
    .getByLabel("Título da tarefa", { exact: true })
    .fill("Apresentação final revisada");
  await page.getByLabel("Prioridade", { exact: true }).selectOption("alta");
  await capture(page, "05-edicao.png");
  await page
    .getByRole("button", { name: "Salvar alterações", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Minhas tarefas", exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Pesquisar", { exact: true })
    .fill("Apresentação final revisada");
  row = page
    .getByRole("row")
    .filter({ hasText: "Apresentação final revisada" });
  await expect(row).toBeVisible();
  const updated = await (
    await request.get(`/api/tarefas/${created.id}`)
  ).json();
  expect(updated.title).toBe("Apresentação final revisada");
  expect(updated.priority).toBe("alta");
  await capture(page, "06-edicao-sucesso.png");
  await row.getByRole("button", { name: "Excluir", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await capture(page, "07-exclusao-confirmacao.png");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Excluir", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Excluir", exact: true })
    .click();
  await expect(row).toHaveCount(0);
  await expect(
    page.getByText("Nenhuma tarefa encontrada.", { exact: false }),
  ).toBeVisible();
  await capture(page, "08-exclusao-sucesso.png");
  const deleted = await request.get(`/api/tarefas/${created.id}`);
  expect(deleted.status()).toBe(404);
  expect(
    operations.some((item) => item.method === "POST" && item.status === 201),
  ).toBeTruthy();
  expect(
    operations.some((item) => item.method === "PATCH" && item.status === 200),
  ).toBeTruthy();
  expect(
    operations.some((item) => item.method === "DELETE" && item.status === 204),
  ).toBeTruthy();
  expect(errors).toEqual([]);
  if (process.env.CAPTURE_EVIDENCE === "1")
    await writeFile(
      resolve(evidenceDirectory, "jornada-http.json"),
      JSON.stringify(
        {
          executedAt: new Date().toISOString(),
          created,
          updated,
          deletionStatus: deleted.status(),
          operations,
          consoleErrors: errors,
        },
        null,
        2,
      ) + "\n",
    );
});

test("loading, lista vazia, falha HTTP e nova tentativa", async ({ page }) => {
  await page.route("**/api/tarefas", async (route) => {
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 1500));
    await route.continue();
  });
  await page.goto("/#/tarefas", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByText("Carregando tarefas…", { exact: true }),
  ).toBeVisible();
  await capture(page, "09-loading.png");
  await expect(
    page.getByRole("link", { name: "Detalhes", exact: true }).first(),
  ).toBeVisible();
  await page.unroute("**/api/tarefas");
  await page.route("**/api/tarefas", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({
        erro: "PERSISTENCIA_INDISPONIVEL",
        mensagem:
          "Não foi possível acessar o banco de dados. Tente novamente em instantes.",
      }),
    }),
  );
  await page
    .getByRole("button", { name: "Atualizar tarefas", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível acessar o banco de dados.",
  );
  await capture(page, "10-tratamento-erro.png");
  await page.unroute("**/api/tarefas");
  await page
    .getByRole("button", { name: "Tentar novamente", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Detalhes", exact: true }).first(),
  ).toBeVisible();
  await page.route("**/api/tarefas", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page
    .getByRole("button", { name: "Atualizar tarefas", exact: true })
    .click();
  await expect(
    page.getByText("Nenhuma tarefa encontrada.", { exact: false }),
  ).toBeVisible();
});

test("detalhes inexistentes, conexão indisponível e erro ao criar sem perder campos", async ({
  page,
  request,
}) => {
  await page.goto("/#/tarefas/ffffffff-ffff-4fff-8fff-ffffffffffff");
  await expect(page.getByRole("alert")).toContainText("Tarefa não encontrada.");
  await page.route("**/api/tarefas/*", (route) => route.abort("failed"));
  await page
    .getByRole("button", { name: "Tentar novamente", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Não foi possível comunicar com o servidor.",
  );
  await page.unroute("**/api/tarefas/*");
  await page.goto("/#/nova-tarefa");
  await fillTask(page, "Envio que deve falhar");
  await page.route("**/api/tarefas", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({
            erro: "ERRO_INTERNO",
            mensagem: "Erro interno do servidor.",
          }),
        })
      : route.continue(),
  );
  await page
    .getByRole("button", { name: "Salvar tarefa", exact: true })
    .click();
  await expect(page.getByRole("alert")).toContainText(
    "Erro interno do servidor.",
  );
  await expect(
    page.getByLabel("Título da tarefa", { exact: true }),
  ).toHaveValue("Envio que deve falhar");
  await expect(
    page.getByRole("button", { name: "Salvar tarefa", exact: true }),
  ).toBeEnabled();
  expect(
    (await (await request.get("/api/tarefas")).json()).some(
      (item) => item.title === "Envio que deve falhar",
    ),
  ).toBeFalsy();
});

test("edição inválida, falha PATCH e falha DELETE preservam o registro", async ({
  page,
  request,
}) => {
  const task = await createFixture(request, "Teste de recuperação na edição");
  try {
    await page.goto(`/#/tarefas/${task.id}/editar`);
    await page.getByLabel("Título da tarefa", { exact: true }).fill(" ");
    await page
      .getByRole("button", { name: "Salvar alterações", exact: true })
      .click();
    await expect(page.getByRole("alert")).toContainText(
      "O título deve ter entre 3 e 100 caracteres.",
    );
    await page
      .getByLabel("Título da tarefa", { exact: true })
      .fill("Alteração que não deve chegar ao banco");
    await page.route("**/api/tarefas/*", (route) =>
      route.request().method() === "PATCH"
        ? route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ mensagem: "Falha ao atualizar a tarefa." }),
          })
        : route.continue(),
    );
    await page
      .getByRole("button", { name: "Salvar alterações", exact: true })
      .click();
    await expect(page.getByRole("alert")).toContainText(
      "Falha ao atualizar a tarefa.",
    );
    expect(
      (await (await request.get(`/api/tarefas/${task.id}`)).json()).title,
    ).toBe(task.title);
    await page.unroute("**/api/tarefas/*");
    await page.goto("/#/tarefas");
    await page.getByLabel("Pesquisar", { exact: true }).fill(task.title);
    const row = page.getByRole("row").filter({ hasText: task.title });
    await row.getByRole("button", { name: "Excluir", exact: true }).click();
    await page.route("**/api/tarefas/*", (route) =>
      route.request().method() === "DELETE"
        ? route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ mensagem: "Falha ao excluir a tarefa." }),
          })
        : route.continue(),
    );
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Excluir", exact: true })
      .click();
    await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
      "Falha ao excluir a tarefa.",
    );
    expect((await request.get(`/api/tarefas/${task.id}`)).status()).toBe(200);
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Cancelar", exact: true })
      .click();
    await expect(row).toBeVisible();
  } finally {
    await request.delete(`/api/tarefas/${task.id}`);
  }
});

test("matérias, integridade, check-in, temas, menu e acesso demonstrativo preservados", async ({
  page,
  request,
}) => {
  await page.goto("/#/materias");
  await page
    .getByLabel("Nome da matéria", { exact: true })
    .fill("Disciplina da interface React");
  await page
    .getByRole("button", { name: "Adicionar matéria", exact: true })
    .click();
  let card = page
    .locator(".subject-item")
    .filter({ hasText: "Disciplina da interface React" });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Renomear", exact: true }).click();
  await page
    .getByLabel("Nome da matéria", { exact: true })
    .fill("Disciplina React renomeada");
  await page
    .getByRole("button", { name: "Salvar matéria", exact: true })
    .click();
  card = page
    .locator(".subject-item")
    .filter({ hasText: "Disciplina React renomeada" });
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Remover", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Remover matéria", exact: true })
    .click();
  await expect(card).toHaveCount(0);
  const seeded = page
    .locator(".subject-item")
    .filter({ hasText: "Construção de Software" });
  await seeded.getByRole("button", { name: "Remover", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Remover matéria", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText(
    "vinculados",
  );
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Cancelar", exact: true })
    .click();
  await page.goto("/#/inicio");
  const task = (await (await request.get("/api/tarefas")).json()).find(
    (item) => item.status === "pendente",
  );
  await page
    .getByRole("button", {
      name: `Abrir detalhes de ${task.title}`,
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog").locator(".task-details__name"),
  ).toHaveText(task.title);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Fechar", exact: true })
    .click();
  expect(
    (await (await request.get(`/api/tarefas/${task.id}`)).json()).status,
  ).toBe("pendente");
  await page.getByLabel("Tempo estudado (minutos)", { exact: true }).fill("45");
  await page.locator("#checkin-subject").selectOption({ index: 1 });
  await page
    .getByRole("button", { name: "Enviar check-in", exact: true })
    .click();
  await expect(
    page.getByText(
      "Check-in enviado com sucesso e registrado no seu histórico.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator(".checkin-history")).toContainText("45 min");
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .getByRole("button", { name: "Ativar tema escuro", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page
    .getByRole("button", { name: "Abrir menu de navegação", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-menu-open", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-menu-open", "false");
  await page.goto("/#/login");
  await page.getByRole("tab", { name: "Criar conta", exact: true }).click();
  await page.getByLabel("Nome", { exact: true }).fill("Aluno React");
  await page
    .getByLabel("E-mail acadêmico", { exact: true })
    .fill("aluno@example.invalid");
  await page.getByLabel("Crie uma senha", { exact: true }).fill("demo1234");
  await page.getByLabel("Confirme a senha", { exact: true }).fill("demo1234");
  await page
    .getByRole("button", { name: "Criar conta e entrar", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Olá, Aluno React!", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Sair desta conta", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Bem-vindo de volta", exact: true }),
  ).toBeVisible();
});

test("links HTML anteriores redirecionam para a mesma aplicação React", async ({
  page,
}) => {
  for (const route of ["tarefas", "nova-tarefa", "materias", "login"]) {
    await page.goto(`/${route}.html`);
    await expect(page).toHaveURL(new RegExp(`#/${route}$`));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
});

for (const viewport of [
  { width: 1440, height: 900, name: "desktop" },
  { width: 768, height: 1024, name: "tablet" },
  { width: 390, height: 844, name: "smartphone" },
]) {
  test(`responsividade de telas, criação, edição, detalhes e modal — ${viewport.name}`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize(viewport);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const task = await createFixture(
      request,
      `Atividade responsiva ${viewport.name}`,
    );
    try {
      for (const route of [
        "/inicio",
        "/tarefas",
        "/nova-tarefa",
        "/materias",
        "/login",
        `/tarefas/${task.id}`,
        `/tarefas/${task.id}/editar`,
      ]) {
        await page.goto(`/#${route}`);
        await page.waitForLoadState("networkidle");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        const clipped = await page
          .locator("main input, main select, main textarea")
          .evaluateAll((elements) =>
            elements.some((element) => {
              const rect = element.getBoundingClientRect();
              return (
                rect.width && (rect.right > innerWidth + 1 || rect.left < -1)
              );
            }),
          );
        expect(clipped).toBeFalsy();
        if (route === "/tarefas")
          await capture(page, `${viewport.name}-tarefas.png`, false);
      }
      const fitsViewport = async (element) => {
        const bounds = await element.boundingBox();
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width + 1);
      };
      await page.goto("/#/nova-tarefa");
      await page
        .getByRole("button", { name: "Salvar tarefa", exact: true })
        .click();
      await expect(page.getByRole("alert")).toContainText("O título deve ter");
      await fitsViewport(page.getByRole("alert"));
      await page.route("**/api/tarefas", (route) =>
        route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            mensagem: "Servidor temporariamente indisponível.",
          }),
        }),
      );
      await page.goto("/#/tarefas");
      await page.getByRole("button", { name: "Atualizar tarefas", exact: true }).click();
      await expect(page.getByRole("alert")).toContainText(
        "temporariamente indisponível",
      );
      await fitsViewport(page.getByRole("alert"));
      await page.unroute("**/api/tarefas");
      await page.route("**/api/tarefas", async (route) => {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 700));
        await route.continue();
      });
      await page
        .getByRole("button", { name: "Tentar novamente", exact: true })
        .click();
      const loading = page.getByText("Carregando tarefas…", { exact: true });
      await expect(loading).toBeVisible();
      await fitsViewport(loading);
      await expect(
        page.getByRole("link", { name: "Detalhes", exact: true }).first(),
      ).toBeVisible();
      await page.unroute("**/api/tarefas");
      await page.getByLabel("Pesquisar", { exact: true }).fill(task.title);
      const row = page.getByRole("row").filter({ hasText: task.title });
      await row.getByRole("button", { name: "Concluir", exact: true }).click();
      const notice = page
        .getByRole("status")
        .filter({ hasText: "Tarefa marcada como concluída." });
      await expect(notice).toBeVisible();
      await fitsViewport(notice);
      await row.getByRole("button", { name: "Excluir", exact: true }).click();
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      const rect = await dialog.boundingBox();
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(viewport.width + 1);
      await page.keyboard.press("Shift+Tab");
      await expect(
        dialog.getByRole("button", { name: "Excluir", exact: true }),
      ).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await request.delete(`/api/tarefas/${task.id}`);
    }
  });
}
