import test from "node:test";
import assert from "node:assert/strict";
import {
  filterTasks,
  parseDate,
  taskFields,
  taskPayload,
  validateTask,
} from "../src/utils/tasks.js";

const subjects = [{ id: "subject-1", name: "Cálculo I" }];
const fields = {
  title: "Revisar limites",
  subjectId: "subject-1",
  dueDate: "2099-12-10",
  description: "",
  priority: "alta",
  status: "pendente",
};
test("validação de formulário: obrigatório, data, referência, enums e duplicidade", () => {
  assert.equal(validateTask(fields, subjects, []), null);
  for (const invalid of [
    { ...fields, title: " " },
    { ...fields, title: "a".repeat(101) },
    { ...fields, subjectId: "missing" },
    { ...fields, dueDate: "2099-02-30" },
    { ...fields, priority: "urgente" },
    { ...fields, status: "x" },
    { ...fields, description: "a".repeat(501) },
  ])
    assert(validateTask(invalid, subjects, []));
  assert.match(
    validateTask(fields, subjects, [{ id: "1", ...fields }]).message,
    /Já existe/,
  );
  assert.equal(parseDate("2025-02-29"), null);
});
test("edição reutiliza campos e só envia mudanças, permitindo manter prazo antigo", () => {
  const original = { id: "1", ...fields, dueDate: "2000-01-01" };
  const edited = { ...taskFields(original), title: "Título atualizado" };
  assert.equal(validateTask(edited, subjects, [original], original), null);
  assert.deepEqual(taskPayload(edited, original), {
    title: "Título atualizado",
  });
  assert(
    validateTask(
      { ...edited, dueDate: "2000-01-02" },
      subjects,
      [original],
      original,
    ),
  );
  assert.deepEqual(taskPayload(taskFields(original), original), {});
});
test("pesquisa, filtros e ordenação não alteram a lista original", () => {
  const tasks = [
    { id: "1", ...fields },
    {
      id: "2",
      ...fields,
      title: "Álgebra",
      status: "concluida",
      priority: "baixa",
    },
  ];
  assert.equal(filterTasks(tasks, { search: "limites" }).length, 1);
  assert.equal(filterTasks(tasks, { status: "concluida" })[0].id, "2");
  assert.equal(filterTasks(tasks, { sort: "title" })[0].id, "2");
  assert.equal(filterTasks(tasks, { search: "inexistente" }).length, 0);
  assert.equal(tasks[0].id, "1");
});
