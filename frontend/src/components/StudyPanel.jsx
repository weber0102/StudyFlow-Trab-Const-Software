import { useState } from "react";
import { useStudy } from "../context/StudyContext.jsx";
import { useResource } from "../hooks/useResource.js";
import { useMutation } from "../hooks/useMutation.js";
import { studyApi } from "../services/api.js";
import { normalize } from "../utils/tasks.js";
import { Button, EmptyState, Feedback, ResourceState } from "./ui.jsx";

export function StudyPanel() {
  const { subjects } = useStudy();
  const recommendations = useResource(studyApi.recommendations);
  const history = useResource(studyApi.history, true, []);
  const mutation = useMutation();
  const [fields, setFields] = useState({
    subjectId: "",
    minutes: "",
    note: "",
  });
  const [feedback, setFeedback] = useState(null);
  const change = (event) => {
    setFields({ ...fields, [event.target.name]: event.target.value });
    setFeedback(null);
    mutation.clearError();
  };
  const submit = async (event) => {
    event.preventDefault();
    if (mutation.pending) return;
    const minutes = Number(fields.minutes);
    if (!subjects.data.some((subject) => subject.id === fields.subjectId)) {
      setFeedback({
        type: "error",
        message: "Selecione uma matéria cadastrada.",
      });
      return;
    }
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) {
      setFeedback({
        type: "error",
        message: "Informe uma duração inteira entre 1 e 600 minutos.",
      });
      return;
    }
    if (fields.note.length > 180) {
      setFeedback({
        type: "error",
        message: "A observação pode ter no máximo 180 caracteres.",
      });
      return;
    }
    const saved = await mutation.run(() =>
      studyApi.checkin({
        subjectId: fields.subjectId,
        minutes,
        note: normalize(fields.note),
      }),
    );
    if (saved) {
      history.update((items) => [saved, ...items]);
      setFields({ subjectId: "", minutes: "", note: "" });
      setFeedback({
        type: "success",
        message: "Check-in enviado com sucesso e registrado no seu histórico.",
      });
    }
  };
  return (
    <section
      className="study-sync-layout"
      aria-label="Recomendações e check-in de estudo"
    >
      <article className="panel recommendations-panel">
        <header className="panel-heading">
          <div>
            <p className="eyebrow">Dados acadêmicos</p>
            <h2>Recomendações para estudar</h2>
            <p>Sugestões para organizar seus próximos blocos de estudo.</p>
          </div>
          <Button
            variant="secondary"
            disabled={recommendations.loading}
            onClick={recommendations.reload}
          >
            Atualizar recomendações
          </Button>
        </header>
        <ResourceState
          resource={recommendations}
          label="Carregando recomendações…"
        >
          {recommendations.data && (
            <ul className="recommendation-grid">
              {recommendations.data.recommendations.map((item) => (
                <li className="recommendation-card" key={item.id}>
                  <p className="recommendation-card__subject">{item.subject}</p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="recommendation-card__duration">
                    {item.duration}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </ResourceState>
      </article>
      <aside className="card checkin-card">
        <p className="eyebrow">Sua sessão de estudo</p>
        <h2>Registrar estudo</h2>
        <p className="field-help">
          Registre o que estudou e acompanhe as últimas sessões.
        </p>
        <form onSubmit={submit} noValidate aria-label="Registrar estudo">
          <div className="field">
            <label htmlFor="checkin-subject">Matéria</label>
            <select
              id="checkin-subject"
              name="subjectId"
              value={fields.subjectId}
              onChange={change}
              required
            >
              <option value="">Selecione uma matéria</option>
              {subjects.data.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="checkin-minutes">Tempo estudado (minutos)</label>
            <input
              id="checkin-minutes"
              name="minutes"
              type="number"
              min="1"
              max="600"
              value={fields.minutes}
              onChange={change}
              required
              placeholder="Ex.: 45"
            />
          </div>
          <div className="field">
            <label htmlFor="checkin-note">Observação</label>
            <textarea
              id="checkin-note"
              name="note"
              maxLength={180}
              value={fields.note}
              onChange={change}
              placeholder="Ex.: revisei os principais conceitos."
            />
          </div>
          <Button type="submit" disabled={mutation.pending || subjects.loading}>
            {mutation.pending ? "Enviando check-in…" : "Enviar check-in"}
          </Button>
          <Feedback
            message={mutation.error || feedback?.message}
            type={mutation.error ? "error" : feedback?.type}
          />
        </form>
        <div className="checkin-history-wrap">
          <h3>Últimos check-ins</h3>
          <ResourceState resource={history} label="Carregando histórico…">
            {history.data.length ? (
              <ul className="checkin-history">
                {history.data.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.subject}</strong>
                      <span>{item.note || "Check-in sem observações."}</span>
                    </div>
                    <span className="checkin-history__minutes">
                      {item.minutes} min
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState>Nenhum check-in enviado ainda.</EmptyState>
            )}
          </ResourceState>
        </div>
      </aside>
    </section>
  );
}
