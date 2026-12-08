import { useCallback } from "react";
import { useStudy } from "../context/StudyContext.jsx";
import { useResource } from "../hooks/useResource.js";
import { useMutation } from "../hooks/useMutation.js";
import { navigate } from "../hooks/useHashRoute.js";
import { tasksApi } from "../services/api.js";
import { TaskForm } from "../components/TaskForm.jsx";
import { EmptyState, PageIntro, ResourceState } from "../components/ui.jsx";

export function TaskEditorPage({ id }) {
  const { tasks, subjects, saveTask, notify } = useStudy();
  const loader = useCallback((signal) => tasksApi.get(id, signal), [id]);
  const original = useResource(loader, Boolean(id));
  const mutation = useMutation();
  const save = async (body) => {
    const saved = await mutation.run(() => saveTask(body, id));
    if (saved) {
      notify(
        id
          ? "Tarefa atualizada com sucesso."
          : "Tarefa cadastrada com sucesso.",
      );
      navigate("/tarefas");
    }
  };
  const form = (
    <ResourceState resource={subjects} label="Carregando matérias…">
      {subjects.data.length ? (
        <section className="card form-card">
          <h2>{id ? "Atualizar dados da tarefa" : "Dados da tarefa"}</h2>
          <TaskForm
            initialData={id ? original.data : null}
            subjects={subjects.data}
            tasks={tasks.data}
            onSubmit={save}
            pending={mutation.pending}
            error={mutation.error}
          />
        </section>
      ) : (
        <EmptyState>
          Cadastre uma matéria antes de criar tarefas.{" "}
          <a className="inline-link" href="#/materias">
            Abrir Matérias
          </a>
          .
        </EmptyState>
      )}
    </ResourceState>
  );
  return (
    <>
      <PageIntro
        eyebrow={id ? "Atualize sua atividade" : "Planeje uma atividade"}
        title={id ? "Editar tarefa" : "Cadastrar nova tarefa"}
      >
        Registre uma atividade e acompanhe-a no painel e na lista de tarefas.
      </PageIntro>
      <div className="form-layout">
        {id ? (
          <ResourceState
            resource={original}
            label="Carregando tarefa para edição…"
          >
            {original.data && form}
          </ResourceState>
        ) : (
          form
        )}
        <aside className="card side-note">
          <h2>Como funciona</h2>
          <p>
            As alterações são confirmadas pelo servidor e salvas no banco de
            dados.
          </p>
          <ul>
            <li>Título, matéria, prazo, prioridade e status são validados.</li>
            <li>O mesmo formulário é usado para cadastrar e editar tarefas.</li>
            <li>
              Gerencie suas disciplinas em{" "}
              <a className="inline-link" href="#/materias">
                Matérias
              </a>
              .
            </li>
          </ul>
        </aside>
      </div>
    </>
  );
}
