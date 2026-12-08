import { useCallback } from "react";
import { useResource } from "../hooks/useResource.js";
import { tasksApi } from "../services/api.js";
import { TaskDetails } from "../components/TaskDetails.jsx";
import { LinkButton, PageIntro, ResourceState } from "../components/ui.jsx";

export function TaskDetailsPage({ id }) {
  const loader = useCallback((signal) => tasksApi.get(id, signal), [id]);
  const task = useResource(loader);
  return (
    <>
      <PageIntro
        eyebrow="Sua atividade"
        title="Detalhes da tarefa"
        action={
          <LinkButton to="/tarefas" variant="secondary">
            Voltar às tarefas
          </LinkButton>
        }
      >
        Confira as informações registradas para esta atividade.
      </PageIntro>
      <ResourceState resource={task} label="Carregando detalhes…">
        {task.data && (
          <section className="card form-card task-details-card">
            <TaskDetails task={task.data} />
            <div className="form-actions">
              <LinkButton to={`/tarefas/${id}/editar`}>
                Editar tarefa
              </LinkButton>
              <LinkButton to="/tarefas" variant="secondary">
                Ver todas
              </LinkButton>
            </div>
          </section>
        )}
      </ResourceState>
    </>
  );
}
