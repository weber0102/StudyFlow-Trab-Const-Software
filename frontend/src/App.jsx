import { Component, useEffect } from "react";
import { Layout } from "./components/Layout.jsx";
import { LinkButton } from "./components/ui.jsx";
import { SessionProvider } from "./context/SessionContext.jsx";
import { StudyProvider } from "./context/StudyContext.jsx";
import { useHashRoute } from "./hooks/useHashRoute.js";
import { HomePage } from "./pages/HomePage.jsx";
import { TasksPage } from "./pages/TasksPage.jsx";
import { TaskDetailsPage } from "./pages/TaskDetailsPage.jsx";
import { TaskEditorPage } from "./pages/TaskEditorPage.jsx";
import { SubjectsPage } from "./pages/SubjectsPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="page-shell">
          <h1>Não foi possível exibir esta tela.</h1>
          <p>Recarregue a página para tentar novamente.</p>
          <button onClick={() => window.location.reload()}>Recarregar</button>
        </main>
      );
    return this.props.children;
  }
}
function ApplicationRoutes() {
  const route = useHashRoute();
  const edit = route.match(/^\/tarefas\/([^/]+)\/editar$/);
  const details = route.match(/^\/tarefas\/([^/]+)$/);
  useEffect(() => {
    document.title = `StudyFlow | ${route === "/materias" ? "Matérias" : route === "/login" ? "Entrar" : route === "/nova-tarefa" ? "Nova tarefa" : route.startsWith("/tarefas") ? "Tarefas" : "Início"}`;
  }, [route]);
  let page;
  if (route === "/inicio" || route === "/") page = <HomePage />;
  else if (route === "/tarefas") page = <TasksPage />;
  else if (route === "/nova-tarefa") page = <TaskEditorPage key="new" />;
  else if (edit) page = <TaskEditorPage key={edit[1]} id={edit[1]} />;
  else if (details) page = <TaskDetailsPage key={details[1]} id={details[1]} />;
  else if (route === "/materias") page = <SubjectsPage />;
  else if (route === "/login") page = <LoginPage />;
  else
    page = (
      <section className="card form-card">
        <h1>Página não encontrada</h1>
        <p>Escolha uma opção do menu para continuar.</p>
        <LinkButton to="/inicio">Voltar ao início</LinkButton>
      </section>
    );
  return <Layout route={route}>{page}</Layout>;
}
export default function App() {
  return (
    <ErrorBoundary>
      <SessionProvider>
        <StudyProvider>
          <ApplicationRoutes />
        </StudyProvider>
      </SessionProvider>
    </ErrorBoundary>
  );
}
