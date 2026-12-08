import { formatDate, priorities, statuses } from "../utils/tasks.js";
import { Badge, Button, EmptyState } from "./ui.jsx";

export function TaskList({ tasks, onStatus, onDelete, pending }) {
  if (!tasks.length)
    return (
      <EmptyState>
        Nenhuma tarefa encontrada. Ajuste os filtros ou cadastre uma nova
        atividade.
      </EmptyState>
    );
  return (
    <div className="table-container">
      <table className="task-table">
        <thead>
          <tr>
            {[
              "Tarefa",
              "Matéria",
              "Prazo",
              "Prioridade",
              "Status",
              "Ações",
            ].map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} data-task-id={task.id}>
              <td data-label="Tarefa" className="task-name">
                {task.title}
              </td>
              <td data-label="Matéria">{task.subject}</td>
              <td data-label="Prazo">{formatDate(task.dueDate)}</td>
              <td data-label="Prioridade">
                <Badge value={task.priority}>{priorities[task.priority]}</Badge>
              </td>
              <td data-label="Status">
                <Badge value={task.status}>{statuses[task.status]}</Badge>
              </td>
              <td data-label="Ações" className="task-actions-cell">
                <div className="task-actions">
                  <a
                    className="button task-action"
                    href={`#/tarefas/${task.id}`}
                  >
                    Detalhes
                  </a>
                  <a
                    className="button task-action"
                    href={`#/tarefas/${task.id}/editar`}
                  >
                    Editar
                  </a>
                  <Button
                    className="task-action"
                    disabled={pending}
                    onClick={() => onStatus(task)}
                  >
                    {task.status === "concluida" ? "Reabrir" : "Concluir"}
                  </Button>
                  <Button
                    className="task-action task-action--danger"
                    disabled={pending}
                    onClick={() => onDelete(task)}
                  >
                    Excluir
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
