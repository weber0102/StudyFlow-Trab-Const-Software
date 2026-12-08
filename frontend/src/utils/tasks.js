export const priorities = { alta: "Alta", media: "Média", baixa: "Baixa" };
export const statuses = { pendente: "Pendente", concluida: "Concluída" };
export const normalize = (text) =>
  String(text || "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ");
export const localDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
export const parseDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) || localDate(date) !== value
    ? null
    : date;
};
export const formatDate = (value) =>
  parseDate(value)
    ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" })
        .format(parseDate(value))
        .replace(".", "")
    : "Data inválida";
export const emptyTask = {
  title: "",
  subjectId: "",
  description: "",
  dueDate: "",
  priority: "media",
  status: "pendente",
};
export const taskFields = (task) =>
  Object.fromEntries(
    Object.keys(emptyTask).map((key) => [key, task?.[key] ?? emptyTask[key]]),
  );
export const validateTask = (fields, subjects, tasks, original = null) => {
  const title = normalize(fields.title);
  if (title.length < 3 || title.length > 100)
    return {
      field: "title",
      message: "O título deve ter entre 3 e 100 caracteres.",
    };
  if (!subjects.some((entry) => entry.id === fields.subjectId))
    return { field: "subjectId", message: "Selecione uma matéria cadastrada." };
  if (fields.description.length > 500)
    return {
      field: "description",
      message: "A descrição pode ter no máximo 500 caracteres.",
    };
  if (!parseDate(fields.dueDate))
    return { field: "dueDate", message: "Informe uma data de entrega válida." };
  if (fields.dueDate < localDate() && fields.dueDate !== original?.dueDate)
    return {
      field: "dueDate",
      message: "A data de entrega não pode estar no passado.",
    };
  if (!Object.hasOwn(priorities, fields.priority))
    return { field: "priority", message: "Selecione uma prioridade válida." };
  if (!Object.hasOwn(statuses, fields.status))
    return { field: "status", message: "Selecione um status válido." };
  if (
    tasks.some(
      (task) =>
        task.id !== original?.id &&
        normalize(task.title).toLocaleLowerCase("pt-BR") ===
          title.toLocaleLowerCase("pt-BR") &&
        task.subjectId === fields.subjectId &&
        task.dueDate === fields.dueDate,
    )
  ) {
    return {
      field: "title",
      message: "Já existe uma tarefa com este título, matéria e prazo.",
    };
  }
  return null;
};
export const taskPayload = (fields, original = null) => {
  const normalized = {
    ...fields,
    title: normalize(fields.title),
    description: normalize(fields.description),
  };
  return original
    ? Object.fromEntries(
        Object.entries(normalized).filter(
          ([key, value]) => value !== original[key],
        ),
      )
    : normalized;
};
export const filterTasks = (tasks, filters) =>
  tasks
    .filter(
      (task) =>
        (!filters.search ||
          `${task.title} ${task.subject} ${task.description}`
            .toLocaleLowerCase("pt-BR")
            .includes(normalize(filters.search).toLocaleLowerCase("pt-BR"))) &&
        (!filters.subject || filters.subject === task.subjectId) &&
        (!filters.status || filters.status === task.status) &&
        (!filters.priority || filters.priority === task.priority),
    )
    .sort((a, b) => {
      if (filters.sort === "title")
        return a.title.localeCompare(b.title, "pt-BR");
      if (filters.sort === "priority")
        return (
          ["alta", "media", "baixa"].indexOf(a.priority) -
          ["alta", "media", "baixa"].indexOf(b.priority)
        );
      return filters.sort === "deadline-desc"
        ? b.dueDate.localeCompare(a.dueDate)
        : a.dueDate.localeCompare(b.dueDate);
    });
