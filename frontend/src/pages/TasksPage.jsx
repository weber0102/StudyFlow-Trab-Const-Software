import { useMemo, useState } from "react";
import { useStudy } from "../context/StudyContext.jsx";
import { useMutation } from "../hooks/useMutation.js";
import { TaskFilters, defaultFilters } from "../components/TaskFilters.jsx";
import { TaskList } from "../components/TaskList.jsx";
import {
  Button,
  ConfirmModal,
  Feedback,
  LinkButton,
  PageIntro,
  ResourceState,
} from "../components/ui.jsx";
import { filterTasks } from "../utils/tasks.js";

export function TasksPage() {
  const { tasks, subjects, saveTask, removeTask, notify } = useStudy();
  const [filters, setFilters] = useState(defaultFilters);
  const [deleting, setDeleting] = useState(null);
  const mutation = useMutation();
  const filtered = useMemo(
    () => filterTasks(tasks.data, filters),
    [tasks.data, filters],
  );
  const toggle = async (task) => {
    const saved = await mutation.run(() =>
      saveTask(
        { status: task.status === "concluida" ? "pendente" : "concluida" },
        task.id,
      ),
    );
    if (saved)
      notify(
        saved.status === "concluida"
          ? "Tarefa marcada como concluída."
          : "Tarefa reaberta para acompanhamento.",
      );
  };
  const confirm = async () => {
    const removed = await mutation.run(() => removeTask(deleting.id));
    if (removed) {
      notify(`“${deleting.title}” foi excluída.`);
      setDeleting(null);
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="Planejamento acadêmico"
        title="Minhas tarefas"
        action={<LinkButton to="/nova-tarefa">+ Nova tarefa</LinkButton>}
      >
        Pesquise, filtre, ordene e atualize suas atividades sem recarregar a
        página.
      </PageIntro>
      <div className="task-sync-bar">
        <p className="field-help">
          Tarefas salvas no banco de dados do servidor.
        </p>
        <Button
          variant="secondary"
          disabled={tasks.loading || mutation.pending}
          onClick={tasks.reload}
        >
          Atualizar tarefas
        </Button>
      </div>
      <TaskFilters
        filters={filters}
        onChange={setFilters}
        subjects={subjects.data}
      />
      <section className="panel task-panel" aria-labelledby="tasks-title">
        <header className="panel-heading">
          <h2 id="tasks-title" aria-live="polite">
            {filtered.length}{" "}
            {filtered.length === 1
              ? "tarefa encontrada"
              : "tarefas encontradas"}
          </h2>
        </header>
        {!deleting && <Feedback message={mutation.error} />}
        <ResourceState resource={tasks} label="Carregando tarefas…">
          <TaskList
            tasks={filtered}
            pending={mutation.pending}
            onStatus={toggle}
            onDelete={(task) => {
              mutation.clearError();
              setDeleting(task);
            }}
          />
        </ResourceState>
      </section>
      {deleting && (
        <ConfirmModal
          title="Excluir tarefa?"
          pending={mutation.pending}
          error={mutation.error}
          onCancel={() => setDeleting(null)}
          onConfirm={confirm}
        >
          “{deleting.title}” será excluída. Esta ação não pode ser desfeita.
        </ConfirmModal>
      )}
    </>
  );
}
