import { randomUUID } from "node:crypto";
import { HttpError } from "../errors.js";
import { validateId, validateTask } from "../validation.js";
import { resolveSubject } from "./subject.service.js";

export const createTaskService = (repository, subjects) => {
  const get = async (id) => {
    const task = await repository.get(validateId(id));
    if (!task)
      throw new HttpError(
        404,
        "TAREFA_NAO_ENCONTRADA",
        "Tarefa não encontrada.",
      );
    return task;
  };
  const rejectDuplicate = async (task, excludedId) => {
    if (await repository.findDuplicate(task, excludedId)) {
      throw new HttpError(
        409,
        "TAREFA_DUPLICADA",
        "Já existe uma tarefa com este título, matéria e prazo.",
        "title",
      );
    }
  };
  return {
    list: repository.list,
    get,
    async create(body) {
      const fields = validateTask(body);
      const task = {
        id: randomUUID(),
        ...fields,
        ...(await resolveSubject(fields, subjects)),
        createdAt: new Date().toISOString(),
      };
      await rejectDuplicate(task);
      return repository.create(task);
    },
    async update(id, body) {
      const current = await get(id);
      const fields = validateTask(body, { partial: true });
      const relation =
        fields.subject || fields.subjectId
          ? await resolveSubject(fields, subjects)
          : {};
      const task = {
        ...current,
        ...fields,
        ...relation,
        updatedAt: new Date().toISOString(),
      };
      await rejectDuplicate(task, current.id);
      return repository.update(task);
    },
    async remove(id) {
      await repository.remove((await get(id)).id);
    },
  };
};
