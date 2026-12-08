import { randomUUID } from "node:crypto";
import { HttpError } from "../errors.js";
import { textField, validateBody, validateId } from "../validation.js";

export const createSubjectService = (repository) => {
  const get = async (id) => {
    const subject = await repository.get(validateId(id));
    if (!subject)
      throw new HttpError(
        404,
        "MATERIA_NAO_ENCONTRADA",
        "Matéria não encontrada.",
      );
    return subject;
  };
  const nameFromBody = (body) => {
    validateBody(body, ["name"]);
    return textField(body.name, "name", 1, 60);
  };
  const rejectDuplicate = async (name, id) => {
    const duplicate = await repository.findByName(name);
    if (duplicate && duplicate.id !== id)
      throw new HttpError(
        409,
        "MATERIA_DUPLICADA",
        "Esta matéria já está cadastrada.",
        "name",
      );
  };
  return {
    list: repository.list,
    get,
    async create(body) {
      const name = nameFromBody(body);
      await rejectDuplicate(name);
      return repository.create({
        id: randomUUID(),
        name,
        createdAt: new Date().toISOString(),
      });
    },
    async update(id, body) {
      const current = await get(id);
      const name = nameFromBody(body);
      await rejectDuplicate(name, current.id);
      return repository.update({
        ...current,
        name,
        updatedAt: new Date().toISOString(),
      });
    },
    async remove(id) {
      const subject = await get(id);
      if (await repository.hasDependents(subject.id))
        throw new HttpError(
          409,
          "MATERIA_EM_USO",
          "Esta matéria possui tarefas ou check-ins vinculados e não pode ser removida.",
        );
      await repository.remove(subject.id);
    },
  };
};

export const resolveSubject = async (fields, repository) => {
  const byId = fields.subjectId ? await repository.get(fields.subjectId) : null;
  const byName = fields.subject
    ? await repository.findByName(fields.subject)
    : null;
  const subject = fields.subjectId ? byId : byName;
  if (!subject)
    throw new HttpError(
      400,
      "REFERENCIA_INVALIDA",
      "Cadastre ou selecione uma matéria existente.",
      "subject",
    );
  if (fields.subjectId && fields.subject && byName?.id !== subject.id) {
    throw new HttpError(
      400,
      "REFERENCIA_INVALIDA",
      "O nome e o ID informados não correspondem à mesma matéria.",
      "subject",
    );
  }
  return { subject: subject.name, subjectId: subject.id };
};
