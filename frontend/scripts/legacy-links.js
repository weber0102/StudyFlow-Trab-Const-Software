import { writeFile } from "node:fs/promises";

const aliases = {
  "tarefas.html": "tarefas",
  "nova-tarefa.html": "nova-tarefa",
  "materias.html": "materias",
  "login.html": "login",
};
for (const [file, route] of Object.entries(aliases)) {
  await writeFile(
    new URL(`../dist/${file}`, import.meta.url),
    `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=./#/${route}"><title>StudyFlow</title><a href="./#/${route}">Abrir StudyFlow</a></html>\n`,
  );
}
