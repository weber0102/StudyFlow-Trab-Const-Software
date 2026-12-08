import { useEffect, useRef, useState } from "react";
import { taskFields, taskPayload, validateTask } from "../utils/tasks.js";
import { Button, Feedback, LinkButton } from "./ui.jsx";

export function TaskForm({
  initialData = null,
  subjects,
  tasks,
  onSubmit,
  pending,
  error,
}) {
  const [fields, setFields] = useState(() => taskFields(initialData));
  const [validation, setValidation] = useState(null);
  const form = useRef(null);
  const change = (event) => {
    setFields({ ...fields, [event.target.name]: event.target.value });
    setValidation(null);
  };
  const errorField = error?.field === "subject" ? "subjectId" : error?.field;
  const invalid = (name) => validation?.field === name || errorField === name;
  useEffect(() => {
    if (errorField) form.current?.elements[errorField]?.focus();
  }, [errorField, error]);
  const submit = (event) => {
    event.preventDefault();
    if (pending) return;
    const failure = validateTask(fields, subjects, tasks, initialData);
    setValidation(failure);
    if (failure) {
      form.current.elements[failure.field]?.focus();
      return;
    }
    const body = taskPayload(fields, initialData);
    if (!Object.keys(body).length) {
      setValidation({ message: "Nenhuma alteração para salvar." });
      return;
    }
    onSubmit(body);
  };
  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      aria-label={initialData ? "Editar tarefa" : "Cadastrar tarefa"}
    >
      <div className="field">
        <label htmlFor="task-title">Título da tarefa</label>
        <input
          id="task-title"
          name="title"
          value={fields.title}
          onChange={change}
          maxLength={100}
          required
          aria-invalid={invalid("title")}
          aria-describedby="task-form-feedback"
          placeholder="Ex.: Entregar lista de exercícios"
        />
        <p className="field-help">Use de 3 a 100 caracteres.</p>
      </div>
      <div className="field">
        <label htmlFor="task-subject">Matéria</label>
        <select
          id="task-subject"
          name="subjectId"
          value={fields.subjectId}
          onChange={change}
          required
          aria-invalid={invalid("subjectId")}
        >
          <option value="">Selecione uma matéria</option>
          {subjects.map((subject) => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
        <p className="field-help">
          <a className="inline-link" href="#/materias">
            Cadastre uma nova disciplina
          </a>{" "}
          se ela não estiver na lista.
        </p>
      </div>
      <div className="field">
        <label htmlFor="task-description">Descrição</label>
        <textarea
          id="task-description"
          name="description"
          value={fields.description}
          onChange={change}
          maxLength={500}
          aria-invalid={invalid("description")}
          placeholder="Inclua instruções ou observações importantes."
        />
      </div>
      <div className="field-grid">
        <div className="field">
          <label htmlFor="task-due-date">Data de entrega</label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={fields.dueDate}
            onChange={change}
            required
            aria-invalid={invalid("dueDate")}
          />
        </div>
        <div className="field">
          <label htmlFor="task-priority">Prioridade</label>
          <select
            id="task-priority"
            name="priority"
            value={fields.priority}
            onChange={change}
          >
            {Object.entries({
              media: "Média",
              alta: "Alta",
              baixa: "Baixa",
            }).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="task-status">Status</label>
        <select
          id="task-status"
          name="status"
          value={fields.status}
          onChange={change}
        >
          <option value="pendente">Pendente</option>
          <option value="concluida">Concluída</option>
        </select>
      </div>
      <div id="task-form-feedback">
        <Feedback message={validation?.message || error} />
      </div>
      <div className="form-actions">
        <Button type="submit" disabled={pending}>
          {pending
            ? initialData
              ? "Atualizando…"
              : "Salvando…"
            : initialData
              ? "Salvar alterações"
              : "Salvar tarefa"}
        </Button>
        <LinkButton to="/tarefas" variant="secondary">
          Cancelar
        </LinkButton>
      </div>
    </form>
  );
}
