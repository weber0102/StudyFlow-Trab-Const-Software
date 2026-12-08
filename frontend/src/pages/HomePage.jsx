import { useCallback, useState } from "react";
import { useStudy } from "../context/StudyContext.jsx";
import { useSession } from "../context/SessionContext.jsx";
import { useResource } from "../hooks/useResource.js";
import { tasksApi } from "../services/api.js";
import { TaskDetails } from "../components/TaskDetails.jsx";
import { StudyPanel } from "../components/StudyPanel.jsx";
import {
  Badge,
  Button,
  EmptyState,
  LinkButton,
  Modal,
  PageIntro,
  ResourceState,
} from "../components/ui.jsx";
import { formatDate, statuses } from "../utils/tasks.js";

function DetailsDialog({ id, onClose }) {
  const loader = useCallback((signal) => tasksApi.get(id, signal), [id]);
  const resource = useResource(loader);
  return (
    <Modal title="Detalhes da tarefa" onClose={onClose}>
      <ResourceState resource={resource} label="Carregando detalhes…">
        {resource.data && <TaskDetails task={resource.data} />}
      </ResourceState>
      <div className="task-modal__actions">
        <LinkButton to={`/tarefas/${id}/editar`}>Editar tarefa</LinkButton>
        <Button onClick={onClose}>Fechar</Button>
      </div>
    </Modal>
  );
}
export function HomePage() {
  const { tasks, subjects } = useStudy();
  const { session } = useSession();
  const [selected, setSelected] = useState(null);
  const pending = tasks.data
    .filter((task) => task.status === "pendente")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const completed = tasks.data.filter((task) => task.status === "concluida");
  return (
    <>
      <PageIntro
        eyebrow="Seu painel de estudos"
        title={`Olá, ${session?.name || "Weber"}. Vamos organizar sua semana?`}
        action={<LinkButton to="/nova-tarefa">+ Adicionar tarefa</LinkButton>}
      >
        Acompanhe as tarefas acadêmicas, os prazos e o andamento do seu plano de
        estudos em um só lugar.
      </PageIntro>
      <aside className="notice">
        Matérias, tarefas e check-ins ficam salvos no banco de dados e continuam
        disponíveis após reiniciar o servidor. Sua conta demonstrativa e
        preferências ficam neste navegador.
      </aside>
      <section className="stats-grid" aria-label="Resumo das tarefas">
        {[
          ["Tarefas pendentes", pending.length, "Atividades para acompanhar"],
          ["Concluídas", completed.length, "Tarefas concluídas"],
          [
            "Próximo prazo",
            pending[0] ? formatDate(pending[0].dueDate) : "Sem prazo",
            pending[0]?.title || "Nenhuma tarefa pendente",
          ],
        ].map(([label, value, detail]) => (
          <article className="card stat-card" key={label}>
            <p className="stat-label">{label}</p>
            <p className="stat-value">
              {tasks.loading || tasks.error ? "—" : value}
            </p>
            <p className="stat-detail">{detail}</p>
          </article>
        ))}
      </section>
      <section className="content-grid" aria-label="Detalhes do painel">
        <article className="panel">
          <header className="panel-heading">
            <div>
              <h2>Próximas tarefas</h2>
              <p>Ordenadas automaticamente pelos prazos mais próximos.</p>
            </div>
            <LinkButton to="/tarefas" variant="secondary">
              Ver todas
            </LinkButton>
          </header>
          <ResourceState resource={tasks} label="Carregando tarefas…">
            {pending.length ? (
              <ul className="task-list">
                {pending.slice(0, 3).map((task) => (
                  <li key={task.id}>
                    <button
                      type="button"
                      className="task-open"
                      aria-label={`Abrir detalhes de ${task.title}`}
                      onClick={() => setSelected(task.id)}
                    >
                      ↗
                    </button>
                    <div className="task-copy">
                      <a href={`#/tarefas/${task.id}`}>{task.title}</a>
                      <p>
                        {task.subject} · Entrega em {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <Badge value={task.status}>{statuses[task.status]}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>
                Nenhuma tarefa pendente. Planeje sua próxima atividade.
              </EmptyState>
            )}
          </ResourceState>
        </article>
        <aside className="panel">
          <header className="panel-heading">
            <h2>Matérias ativas</h2>
          </header>
          <ResourceState resource={subjects} label="Carregando matérias…">
            {subjects.data.length ? (
              <ul className="plain-list">
                {subjects.data.map((subject) => (
                  <li key={subject.id}>
                    <strong>{subject.name}</strong>
                    <span>
                      {
                        pending.filter((task) => task.subjectId === subject.id)
                          .length
                      }{" "}
                      tarefas pendentes
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>Cadastre suas matérias para começar.</EmptyState>
            )}
          </ResourceState>
        </aside>
      </section>
      <StudyPanel />
      {selected && (
        <DetailsDialog id={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
}
