import { useState } from "react";
import { useStudy } from "../context/StudyContext.jsx";
import { useMutation } from "../hooks/useMutation.js";
import { SubjectForm } from "../components/SubjectForm.jsx";
import { SubjectCard } from "../components/SubjectCard.jsx";
import {
  Button,
  ConfirmModal,
  EmptyState,
  LinkButton,
  PageIntro,
  ResourceState,
} from "../components/ui.jsx";

export function SubjectsPage() {
  const { subjects, tasks, saveSubject, removeSubject, notify } = useStudy();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const mutation = useMutation();
  const save = async (name, id) => {
    const result = await mutation.run(() => saveSubject(name, id));
    if (result) {
      setEditing(null);
      notify("Matéria salva com sucesso.");
    }
    return result;
  };
  const remove = async () => {
    const result = await mutation.run(() => removeSubject(deleting.id));
    if (result) {
      if (editing?.id === deleting.id) setEditing(null);
      setDeleting(null);
      notify("Matéria removida da sua lista.");
    }
  };
  return (
    <>
      <PageIntro
        eyebrow="Organização acadêmica"
        title="Minhas matérias"
        action={<LinkButton to="/nova-tarefa">+ Nova tarefa</LinkButton>}
      >
        Cadastre as disciplinas do semestre para vinculá-las às suas atividades.
      </PageIntro>
      <div className="form-layout">
        <section className="card form-card">
          <h2>{editing ? "Renomear matéria" : "Adicionar matéria"}</h2>
          <SubjectForm
            key={editing?.id || "new"}
            subject={editing}
            onSubmit={save}
            onCancel={() => {
              mutation.clearError();
              setEditing(null);
            }}
            pending={mutation.pending}
            error={!deleting ? mutation.error : null}
          />
        </section>
        <aside className="card side-note">
          <h2>Como funciona</h2>
          <p>As matérias ficam salvas no banco de dados do servidor.</p>
          <ul>
            <li>Use uma mesma matéria em diversas tarefas.</li>
            <li>Renomear atualiza o nome nas atividades vinculadas.</li>
            <li>Matérias com tarefas ou check-ins não podem ser removidas.</li>
          </ul>
        </aside>
      </div>
      <section className="panel subject-panel">
        <header className="panel-heading">
          <div>
            <h2>Matérias cadastradas</h2>
            <p>{subjects.data.length} disciplinas no catálogo</p>
          </div>
          <Button
            variant="secondary"
            disabled={subjects.loading || mutation.pending}
            onClick={subjects.reload}
          >
            Atualizar matérias
          </Button>
        </header>
        <ResourceState resource={subjects} label="Carregando matérias…">
          {subjects.data.length ? (
            <ul className="subject-grid">
              {subjects.data.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  taskCount={
                    tasks.data.filter((task) => task.subjectId === subject.id)
                      .length
                  }
                  pending={mutation.pending}
                  onEdit={(item) => {
                    mutation.clearError();
                    setEditing(item);
                    window.scrollTo(0, 0);
                  }}
                  onDelete={(item) => {
                    mutation.clearError();
                    setDeleting(item);
                  }}
                />
              ))}
            </ul>
          ) : (
            <EmptyState>
              Nenhuma matéria cadastrada. Adicione sua primeira disciplina
              acima.
            </EmptyState>
          )}
        </ResourceState>
      </section>
      {deleting && (
        <ConfirmModal
          title="Remover matéria?"
          pending={mutation.pending}
          error={mutation.error}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
          confirmLabel="Remover matéria"
        >
          Remover “{deleting.name}” do catálogo? O servidor verifica se existem
          tarefas ou check-ins vinculados.
        </ConfirmModal>
      )}
    </>
  );
}
