import { formatDate, priorities, statuses } from "../utils/tasks.js";
import { Badge } from "./ui.jsx";

export function TaskDetails({ task }) {
  return (
    <>
      <h3 className="task-details__name">{task.title}</h3>
      <p className="task-details__description">
        {task.description || "Sem descrição adicionada para esta tarefa."}
      </p>
      <dl className="task-details">
        <div>
          <dt>Matéria</dt>
          <dd>{task.subject}</dd>
        </div>
        <div>
          <dt>Prazo</dt>
          <dd>{formatDate(task.dueDate)}</dd>
        </div>
        <div>
          <dt>Prioridade</dt>
          <dd>
            <Badge value={task.priority}>{priorities[task.priority]}</Badge>
          </dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            <Badge value={task.status}>{statuses[task.status]}</Badge>
          </dd>
        </div>
      </dl>
    </>
  );
}
