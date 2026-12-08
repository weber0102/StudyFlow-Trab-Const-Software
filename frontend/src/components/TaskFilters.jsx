import { Button } from "./ui.jsx";

export const defaultFilters = {
  search: "",
  subject: "",
  status: "",
  priority: "",
  sort: "deadline-asc",
};
export function TaskFilters({ filters, onChange, subjects }) {
  const update = (event) =>
    onChange({ ...filters, [event.target.name]: event.target.value });
  return (
    <section className="panel" aria-labelledby="filter-title">
      <header className="panel-heading">
        <div>
          <h2 id="filter-title">Encontrar tarefas</h2>
          <p>
            Os resultados são atualizados enquanto você utiliza os controles.
          </p>
        </div>
      </header>
      <form
        className="filters task-filter-form"
        onSubmit={(event) => event.preventDefault()}
        onReset={(event) => {
          event.preventDefault();
          onChange(defaultFilters);
        }}
      >
        <div className="filter-search">
          <label htmlFor="task-search">Pesquisar</label>
          <input
            id="task-search"
            name="search"
            type="search"
            value={filters.search}
            onChange={update}
            placeholder="Título, matéria ou descrição"
          />
        </div>
        <div>
          <label htmlFor="subject-filter">Matéria</label>
          <select
            id="subject-filter"
            name="subject"
            value={filters.subject}
            onChange={update}
          >
            <option value="">Todas as matérias</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            name="status"
            value={filters.status}
            onChange={update}
          >
            <option value="">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="concluida">Concluída</option>
          </select>
        </div>
        <div>
          <label htmlFor="priority-filter">Prioridade</label>
          <select
            id="priority-filter"
            name="priority"
            value={filters.priority}
            onChange={update}
          >
            <option value="">Todas as prioridades</option>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
        </div>
        <div>
          <label htmlFor="task-sort">Ordenar por</label>
          <select
            id="task-sort"
            name="sort"
            value={filters.sort}
            onChange={update}
          >
            <option value="deadline-asc">Prazo mais próximo</option>
            <option value="deadline-desc">Prazo mais distante</option>
            <option value="priority">Prioridade</option>
            <option value="title">Título de A a Z</option>
          </select>
        </div>
        <div className="filter-actions">
          <Button type="submit">Aplicar</Button>
          <Button type="reset" variant="secondary">
            Limpar
          </Button>
        </div>
      </form>
    </section>
  );
}
