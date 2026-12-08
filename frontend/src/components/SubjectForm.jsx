import { useState } from "react";
import { normalize } from "../utils/tasks.js";
import { Button, Feedback } from "./ui.jsx";

export function SubjectForm({ subject, onSubmit, onCancel, pending, error }) {
  const [name, setName] = useState(subject?.name || "");
  const [validation, setValidation] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    if (pending) return;
    const value = normalize(name);
    if (!value || value.length > 60) {
      setValidation("Informe um nome de matéria com 1 a 60 caracteres.");
      return;
    }
    const saved = await onSubmit(value, subject?.id);
    if (saved && !subject) setName("");
  };
  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={subject ? "Renomear matéria" : "Adicionar matéria"}
    >
      <div className="field">
        <label htmlFor="subject-name">Nome da matéria</label>
        <input
          id="subject-name"
          name="name"
          value={name}
          maxLength={60}
          required
          onChange={(event) => {
            setName(event.target.value);
            setValidation("");
          }}
          placeholder="Ex.: Engenharia de Requisitos"
        />
        <p className="field-help">
          A disciplina ficará disponível nos formulários de tarefas e check-ins.
        </p>
      </div>
      <Feedback message={validation || error} />
      <div className="form-actions">
        <Button type="submit" disabled={pending}>
          {pending
            ? "Salvando…"
            : subject
              ? "Salvar matéria"
              : "Adicionar matéria"}
        </Button>
        {subject && (
          <Button variant="secondary" disabled={pending} onClick={onCancel}>
            Cancelar edição
          </Button>
        )}
      </div>
    </form>
  );
}
