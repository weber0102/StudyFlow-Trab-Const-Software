import { useEffect, useState } from "react";
import { useSession } from "../context/SessionContext.jsx";
import { useStudy } from "../context/StudyContext.jsx";
import { Button, Feedback } from "./ui.jsx";

const saved = (key, fallback) => {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
};
const store = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* A preferência visual permanece válida nesta sessão. */
  }
};

export function Layout({ route, children }) {
  const { session } = useSession();
  const { notice, notify } = useStudy();
  const [theme, setTheme] = useState(() =>
    saved("studyflow-theme", "light") === "dark" ? "dark" : "light",
  );
  const [collapsed, setCollapsed] = useState(
    () => saved("studyflow-sidebar-state", "expanded") === "collapsed",
  );
  const [mobile, setMobile] = useState(
    () => matchMedia("(max-width: 69.999rem)").matches,
  );
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const query = matchMedia("(max-width: 69.999rem)");
    const changed = () => {
      setMobile(query.matches);
      setOpen(false);
    };
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    store("studyflow-theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.sidebar = mobile
      ? "expanded"
      : collapsed
        ? "collapsed"
        : "expanded";
    document.documentElement.dataset.menuOpen = String(mobile && open);
  }, [collapsed, mobile, open]);
  useEffect(() => {
    setOpen(false);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [route]);
  useEffect(() => {
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const links = [
    ["/inicio", "⌂", "Início"],
    ["/tarefas", "✓", "Tarefas"],
    ["/materias", "▦", "Matérias"],
    ["/nova-tarefa", "＋", "Nova tarefa"],
    ["/login", "◎", session ? "Conta" : "Entrar"],
  ];
  const active = route.startsWith("/tarefas") ? "/tarefas" : route;
  const asset = `${import.meta.env.BASE_URL}assets/img/`;
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <div className="header-content">
          <button
            className="menu-toggle"
            type="button"
            aria-label={
              mobile
                ? open
                  ? "Fechar menu de navegação"
                  : "Abrir menu de navegação"
                : collapsed
                  ? "Expandir menu de navegação"
                  : "Recolher menu de navegação"
            }
            aria-expanded={mobile ? open : !collapsed}
            aria-controls="main-nav"
            onClick={() => {
              if (mobile) setOpen(!open);
              else {
                setCollapsed(!collapsed);
                store(
                  "studyflow-sidebar-state",
                  collapsed ? "expanded" : "collapsed",
                );
              }
            }}
          >
            {mobile && open ? "×" : "☰"}
          </button>
          <a
            className="brand"
            href="#/inicio"
            aria-label="StudyFlow, página inicial"
          >
            <span className="brand-mark" aria-hidden="true">
              <img
                className="brand-logo brand-logo--light"
                src={`${asset}studyflow-mark-light.png`}
                alt=""
              />
              <img
                className="brand-logo brand-logo--dark"
                src={`${asset}studyflow-mark-dark.png`}
                alt=""
              />
            </span>
            <span className="brand-name">
              <span>Study</span>
              <span className="brand-flow">Flow</span>
            </span>
          </a>
          <nav
            className="site-nav"
            id="main-nav"
            aria-label="Navegação principal"
          >
            <ul>
              {links.map(([path, icon, label]) => (
                <li key={path}>
                  <a
                    href={`#${path}`}
                    title={label}
                    aria-label={label}
                    aria-current={active === path ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className="nav-icon" aria-hidden="true">
                      {icon}
                    </span>
                    <span className="nav-label">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            type="button"
            className="theme-toggle"
            aria-label={
              theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"
            }
            aria-pressed={theme === "dark"}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span className="theme-toggle__icon" aria-hidden="true">
              {theme === "dark" ? "☀" : "☾"}
            </span>
            <span className="theme-toggle__label">
              {theme === "dark" ? "Claro" : "Escuro"}
            </span>
          </button>
        </div>
      </header>
      <main className="page-shell" id="main-content" tabIndex={-1}>
        {notice && (
          <Feedback type="success" message={notice}>
            <Button variant="secondary" onClick={() => notify("")}>
              Fechar mensagem
            </Button>
          </Feedback>
        )}
        {children}
      </main>
      <footer className="site-footer">
        <div className="footer-content">
          <p>StudyFlow · Etapa 08</p>
          <p>Organize seus estudos com clareza.</p>
        </div>
      </footer>
    </>
  );
}
