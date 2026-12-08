import { Button } from "./ui.jsx";

export function SubjectCard({ subject, taskCount, onEdit, onDelete, pending }) {
  return (
    <li className="subject-item">
      <span className="subject-item__marker" aria-hidden="true">
        ◈
      </span>
      <div>
        <strong>{subject.name}</strong>
        <p className="field-help">
          {taskCount}{" "}
          {taskCount === 1 ? "tarefa vinculada" : "tarefas vinculadas"}
        </p>
      </div>
      <div className="task-actions">
        <Button
          className="task-action"
          disabled={pending}
          onClick={() => onEdit(subject)}
        >
          Renomear
        </Button>
        <Button
          className="subject-remove"
          disabled={pending}
          onClick={() => onDelete(subject)}
        >
          Remover
        </Button>
      </div>
    </li>
  );
}
