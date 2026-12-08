import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

export function Button({
  children,
  variant = "",
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={`button ${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
export function LinkButton({ to, children, variant = "", ...props }) {
  return (
    <a className={`button ${variant}`.trim()} href={`#${to}`} {...props}>
      {children}
    </a>
  );
}
export function Feedback({ message, type = "error", children }) {
  if (!message) return null;
  return (
    <div
      className={`form-feedback feedback-block is-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <p>{message.message || message}</p>
      {children}
    </div>
  );
}
export function Loading({ children = "Carregando…" }) {
  return (
    <p className="async-state is-loading" role="status" aria-live="polite">
      {children}
    </p>
  );
}
export function EmptyState({ children }) {
  return (
    <div className="empty-state" role="status">
      {children}
    </div>
  );
}
export function ResourceState({
  resource,
  children,
  label = "Carregando registros…",
}) {
  if (resource.loading) return <Loading>{label}</Loading>;
  if (resource.error)
    return (
      <Feedback message={resource.error}>
        <Button variant="secondary" onClick={resource.reload}>
          Tentar novamente
        </Button>
      </Feedback>
    );
  return children;
}
export function PageIntro({ eyebrow, title, children, action }) {
  return (
    <section className="page-intro">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <p className="lead">{children}</p>}
      </div>
      {action}
    </section>
  );
}
export function Badge({ value, children }) {
  const colors = {
    alta: "danger",
    media: "warning",
    baixa: "neutral",
    pendente: "warning",
    concluida: "success",
  };
  return (
    <span className={`badge ${colors[value] || "neutral"}`}>{children}</span>
  );
}
export function Modal({ title, children, onClose, busy = false }) {
  const id = useId();
  const dialog = useRef(null);
  const closeRef = useRef(onClose);
  const busyRef = useRef(busy);
  closeRef.current = onClose;
  busyRef.current = busy;
  useEffect(() => {
    const previous = document.activeElement;
    document.body.classList.add("modal-open");
    const node = dialog.current;
    node.querySelector("[data-autofocus], button, a, input")?.focus();
    const onKey = (event) => {
      if (event.key === "Escape" && !busyRef.current) closeRef.current();
      if (event.key !== "Tab") return;
      const items = [
        ...node.querySelectorAll(
          "button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
        ),
      ];
      if (!items.length) {
        event.preventDefault();
        node.focus();
        return;
      }
      const first = items[0],
        last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("modal-open");
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  return createPortal(
    <div
      className="task-modal"
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section
        className="task-modal__dialog"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
      >
        <h2 id={id}>{title}</h2>
        {children}
      </section>
    </div>,
    document.body,
  );
}
export function ConfirmModal({
  title,
  children,
  onCancel,
  onConfirm,
  pending,
  error,
  confirmLabel = "Excluir",
}) {
  return (
    <Modal title={title} onClose={onCancel} busy={pending}>
      <p>{children}</p>
      <Feedback message={error} />
      <div className="task-modal__actions">
        <Button
          variant="secondary"
          data-autofocus
          disabled={pending}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button
          className="task-action--danger"
          disabled={pending}
          onClick={onConfirm}
        >
          {pending ? "Excluindo…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
