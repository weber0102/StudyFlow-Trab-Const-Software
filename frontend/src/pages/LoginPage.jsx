import { useState } from "react";
import { useSession } from "../context/SessionContext.jsx";
import { useMutation } from "../hooks/useMutation.js";
import { navigate } from "../hooks/useHashRoute.js";
import { login, logout, register } from "../services/auth.js";
import { Button, Feedback, LinkButton } from "../components/ui.jsx";

export function LoginPage() {
  const { session, setSession } = useSession();
  const [mode, setMode] = useState("login");
  const [fields, setFields] = useState({
    name: "",
    email: "",
    password: "",
    confirmation: "",
  });
  const mutation = useMutation();
  const change = (event) => {
    setFields({ ...fields, [event.target.name]: event.target.value });
    mutation.clearError();
  };
  const submit = async (event) => {
    event.preventDefault();
    const result = await mutation.run(() =>
      mode === "login" ? login(fields) : register(fields),
    );
    if (result) {
      setSession(result);
      if (mode === "login") navigate("/inicio");
    }
  };
  const chooseTab = (value) => {
    setMode(value);
    setFields({ name: "", email: "", password: "", confirmation: "" });
    mutation.clearError();
  };
  return (
    <section className="auth-layout" aria-labelledby="auth-title">
      <aside className="auth-hero">
        <p className="eyebrow">Área do aluno</p>
        <h1 id="auth-title">Seu planejamento, no seu ritmo.</h1>
        <p className="lead">
          Entre para personalizar sua saudação e manter a sessão de estudos
          neste navegador.
        </p>
        <ul className="auth-benefits">
          <li>
            <span aria-hidden="true">✓</span>Acesse suas matérias e tarefas.
          </li>
          <li>
            <span aria-hidden="true">✓</span>Use o tema claro ou escuro.
          </li>
          <li>
            <span aria-hidden="true">✓</span>Continue seu planejamento neste
            dispositivo.
          </li>
        </ul>
        <p className="auth-local-note">
          <strong>Modo demonstrativo:</strong> esta conta fica somente neste
          navegador. Não use uma senha real. Os dados da API são compartilhados
          nesta demonstração.
        </p>
      </aside>
      <section className="card auth-card" aria-label="Acesso à conta">
        {session ? (
          <div className="auth-session">
            <span className="auth-session__icon" aria-hidden="true">
              ✓
            </span>
            <p className="eyebrow">Sessão ativa</p>
            <h2>Olá, {session.name}!</h2>
            <p>Você está conectado neste navegador.</p>
            <LinkButton to="/inicio">Ir para meu painel</LinkButton>
            <Button
              variant="secondary"
              onClick={() => {
                logout();
                setSession(null);
                chooseTab("login");
              }}
            >
              Sair desta conta
            </Button>
          </div>
        ) : (
          <>
            <div
              className="auth-tabs"
              role="tablist"
              aria-label="Opções de acesso"
            >
              {[
                ["login", "Entrar"],
                ["register", "Criar conta"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  id={`${value}-tab`}
                  role="tab"
                  aria-selected={mode === value}
                  aria-controls={`${mode}-panel`}
                  tabIndex={mode === value ? 0 : -1}
                  type="button"
                  disabled={mutation.pending}
                  onClick={() => chooseTab(value)}
                  onKeyDown={(event) => {
                    if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
                      event.preventDefault();
                      const other = value === "login" ? "register" : "login";
                      chooseTab(other);
                      document.getElementById(`${other}-tab`)?.focus();
                    }
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <form
              id={`${mode}-panel`}
              role="tabpanel"
              aria-labelledby={`${mode}-tab`}
              onSubmit={submit}
            >
              <h2>
                {mode === "login" ? "Bem-vindo de volta" : "Crie sua conta"}
              </h2>
              <p className="field-help">
                Use um acesso demonstrativo deste dispositivo.
              </p>
              {mode === "register" && (
                <div className="field">
                  <label htmlFor="auth-name">Nome</label>
                  <input
                    id="auth-name"
                    name="name"
                    autoComplete="name"
                    maxLength={50}
                    required
                    value={fields.name}
                    onChange={change}
                  />
                </div>
              )}
              <div className="field">
                <label htmlFor="auth-email">E-mail acadêmico</label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={fields.email}
                  onChange={change}
                />
              </div>
              <div className="field">
                <label htmlFor="auth-password">
                  {mode === "register" ? "Crie uma senha" : "Senha"}
                </label>
                <input
                  id="auth-password"
                  name="password"
                  type="password"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  minLength={6}
                  required
                  value={fields.password}
                  onChange={change}
                />
              </div>
              {mode === "register" && (
                <div className="field">
                  <label htmlFor="auth-confirmation">Confirme a senha</label>
                  <input
                    id="auth-confirmation"
                    name="confirmation"
                    type="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={fields.confirmation}
                    onChange={change}
                  />
                </div>
              )}
              <Button type="submit" disabled={mutation.pending}>
                {mutation.pending
                  ? "Aguarde…"
                  : mode === "login"
                    ? "Entrar na minha conta"
                    : "Criar conta e entrar"}
              </Button>
            </form>
            <Feedback message={mutation.error} />
          </>
        )}
      </section>
    </section>
  );
}
