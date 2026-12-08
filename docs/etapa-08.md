# StudyFlow — Etapa 08 Aplicação final com React

## 1. Objetivo e diagnóstico

A interface final do StudyFlow foi migrada para React, mantendo a API REST Express e o SQLite local das Etapas 06 e 07. A publicação sem cobrança acrescenta PostgreSQL no Neon Free, com os mesmos contratos e relacionamentos. O recurso escolhido para a jornada obrigatória é **tarefa**, diretamente relacionado ao planejamento acadêmico.

Antes da migração, cinco páginas HTML compartilhavam CSS e módulos JavaScript que renderizavam elementos manualmente no DOM. A API já tinha GET de lista/individual, POST, PATCH e DELETE de tarefas e matérias, além de recomendações e check-ins. O SQLite já armazenava matérias 1:N tarefas e matérias 1:N check-ins com integridade referencial. Nenhuma tabela foi recriada ou substituída por arrays locais.

A análise identificou uma lacuna para a apresentação final: a interface permitia concluir/reabrir tarefas, mas ainda precisava de uma edição completa dos campos. A aplicação React agora apresenta a jornada **consultar → visualizar → criar → editar → excluir** inteiramente pela interface e pela API própria.

O documento oficial **ETAPA 08 — APLICAÇÃO COM FRAMEWORK FRONT-END** foi conferido. Os nove requisitos e a jornada exigida estão relacionados aos arquivos reais na matriz da seção 12.

## 2. Tecnologia escolhida

Foram utilizados **React 19.3.1**, **React DOM 19.3.1**, **Vite 8.4.1** e o plugin React 6.3.1, com versões exatas no lockfile. React permite representar os elementos existentes como componentes, compartilhar dados por props e Context, e atualizar a interface quando o estado muda. Vite fornece desenvolvimento com módulos e build para distribuição.

React é adequado ao front-end anterior em JavaScript e permite reutilizar CSS e ativos sem alterar o servidor ou o modelo de dados. Angular exigiria uma estrutura maior para este escopo; Vue também seria viável, mas não há uma dependência anterior a preservar. Não foram adicionados Redux ou uma biblioteca de roteamento: o estado nativo e a navegação por hash atendem às telas existentes.

Referências técnicas: [organização de interfaces em React](https://react.dev/learn/thinking-in-react), [Vite](https://vite.dev/guide/) e [build e publicação](https://vite.dev/guide/static-deploy.html).

## 3. Arquitetura final

```text
frontend/src/
├── main.jsx                  # montagem React e CSS
├── App.jsx                   # rotas e composição dos providers
├── components/               # elementos reutilizáveis e do domínio
├── pages/                    # páginas e coordenação das ações
├── context/                  # dados compartilhados e sessão demonstrativa
├── hooks/                    # consultas, mutações e navegação
├── services/                 # HTTP e acesso demonstrativo local
├── utils/                    # validação, datas, filtros e payloads
└── styles/                   # identidade visual reaproveitada e ajustes React
```

```mermaid
flowchart TD
    App --> Layout
    App --> StudyProvider
    StudyProvider --> HomePage
    StudyProvider --> TasksPage
    StudyProvider --> TaskEditorPage
    TasksPage --> TaskList
    TaskList -->|onDelete e onStatus| TasksPage
    TaskEditorPage --> TaskForm
    TaskForm -->|onSubmit| TaskEditorPage
    StudyProvider --> Services[services/api.js]
    Services --> API[API Express existente]
    API --> Repositories[Services e repositories existentes]
    Repositories --> SQLite
```

A implementação anterior foi preservada em `legacy/etapa-07/`, fora da execução e da publicação atuais. Não existem dois front-ends ativos concorrentes. As tags anteriores continuam identificando as entregas históricas. Os links antigos `tarefas.html`, `nova-tarefa.html`, `materias.html` e `login.html` são redirecionados para a mesma aplicação React pelo build.

## 4. Arquivos e componentes

Todos os arquivos têm implementação completa no repositório. Não há dependência de trechos omitidos desta documentação.

| Arquivo | Responsabilidade, informações e comunicação |
| --- | --- |
| `frontend/src/main.jsx` | Usa createRoot e StrictMode, importa App e os estilos. |
| `frontend/src/App.jsx` | Seleciona páginas pela rota, monta providers e trata falha inesperada de renderização. |
| `components/Layout.jsx` | Header, navegação, footer, tema, menu e mensagem compartilhada. Recebe route/children e lê a sessão. |
| `components/ui.jsx` | Button, LinkButton, Feedback, Loading, EmptyState, ResourceState, PageIntro, Badge, Modal e ConfirmModal. Reutilizados em várias páginas. |
| `components/TaskForm.jsx` | Formulário controlado de criação/edição. Recebe initialData, subjects, tasks, pending, error e onSubmit. |
| `components/TaskFilters.jsx` | Pesquisa, filtros e ordenação controlados por filters/onChange da página. |
| `components/TaskList.jsx` | Recebe tarefas e callbacks onStatus/onDelete. Links acessam detalhes e edição. |
| `components/TaskDetails.jsx` | Exibe dados recebidos por props; reutilizado na página de detalhes e no modal do painel. |
| `components/SubjectForm.jsx` | Cadastro e renomeação de matérias; recebe subject, callbacks e estados da operação. |
| `components/SubjectCard.jsx` | Nome, quantidade de tarefas e callbacks para renomear/remover. |
| `components/StudyPanel.jsx` | Recomendações e check-in; estado local do formulário e consultas ao histórico. |
| `pages/HomePage.jsx` | Indicadores derivados, próximas tarefas, matérias e seleção do modal de detalhes. |
| `pages/TasksPage.jsx` | Filtros locais, seleção de exclusão, alteração de status e coordenação da lista. |
| `pages/TaskDetailsPage.jsx` | GET individual, loading, erros e visualização da tarefa. |
| `pages/TaskEditorPage.jsx` | Carrega a tarefa para edição e coordena POST/PATCH do formulário compartilhado. |
| `pages/SubjectsPage.jsx` | Coordena CRUD de matérias e confirmação de remoção. |
| `pages/LoginPage.jsx` | Formulários e sessão demonstrativa anteriores, agora em React. |
| `context/StudyContext.jsx` | Estado compartilhado de tarefas/matérias e operações confirmadas pelo servidor. |
| `context/SessionContext.jsx` | Nome/e-mail da sessão demonstrativa compartilhados entre menu, painel e login. |
| `hooks/useResource.js` | Consulta, loading, erro, retry, abort e descarte de respostas antigas. |
| `hooks/useMutation.js` | Estado de envio/erro e bloqueio de submissões simultâneas. |
| `hooks/useHashRoute.js` | Hash, eventos de navegação e função navigate. |
| `services/api.js` | URL central, Fetch, timeout, JSON, status e funções para os endpoints próprios. |
| `services/auth.js` | Sessão demonstrativa local, compatível com as chaves e hash anteriores. |
| `utils/tasks.js` | Validação, datas, filtros e criação de payloads parciais para PATCH. |
| `styles/style.css`, `components.css`, `responsive.css` | CSS das etapas anteriores reaproveitado e formatado. |
| `styles/react.css` | Ajustes de feedback, acessibilidade, campos inválidos e componentes novos. |
| `frontend/public/assets/` | Logos clara/escura e recomendações existentes. |
| `frontend/package.json`, `package-lock.json`, `vite.config.js` | Dependências, scripts, build, base e proxy de desenvolvimento. |
| `frontend/scripts/legacy-links.js` | Gera os redirecionamentos das URLs HTML anteriores. |
| `frontend/test/`, `playwright.config.js` | Validações e testes reais de navegador, com banco isolado. |

Os caminhos abreviados da tabela são relativos a `frontend/src/`, exceto os explicitamente iniciados por frontend.

No backend, `src/app.js` foi adaptado para servir `frontend/dist` e oferecer GET `/api/health` para verificar disponibilidade do banco na publicação. `services/study.service.js` passou a ler as recomendações em seu novo caminho. Os contratos anteriores, validações, repositories, migrations, seed, arquivo SQLite e regras de integridade foram mantidos. O health check e o CORS têm teste em `backend/test/api.test.js`.

A continuação para hospedagem gratuita acrescentou `backend/src/database/postgres.js`, a migration `001-postgres.sql` e `repositories/postgres.repositories.js`. Services/controllers passaram a usar async/await também com SQLite, sem alterar os contratos. `server.js` seleciona PostgreSQL somente com DATABASE_URL; REQUIRE_EXTERNAL_DATABASE impede iniciar com armazenamento efêmero na nuvem. As migrations/repositories SQLite permanecem disponíveis. DATABASE_URL não pertence ao frontend nem ao Git.

## 5. Organização dos componentes e gerenciamento de estado

Os componentes são funções que retornam JSX. Eles recebem dados por props e eventos por callbacks. Não montam listas com createElement ou innerHTML. O React renderiza o conteúdo a partir dos valores atuais do estado.

### Estado local

- `TaskForm`: useState guarda title, subjectId, description, dueDate, priority e status. Cada input usa value/onChange. O mesmo componente recebe dados vazios para criação e initialData para edição.
- `TasksPage`: useState mantém filtros e a tarefa selecionada para exclusão; useMemo deriva a lista filtrada sem modificar a lista original.
- `SubjectsPage`: mantém a matéria em edição e a selecionada para remoção.
- `HomePage`: mantém o ID da tarefa cujo modal está aberto.
- `Layout`: mantém tema e estado do menu; useEffect sincroniza preferências e atributos necessários ao CSS.

### Estado compartilhado

`StudyProvider` mantém tarefas e matérias porque esses dados são usados pelo painel, listagem e formulários. Os consumidores usam useContext através de `useStudy()`. O provider chama `useResource` para cada coleção, preservando loading/erro independentes: uma falha de recomendações, por exemplo, não apaga as tarefas.

`SessionProvider` compartilha somente a sessão demonstrativa. Não foi confundido com autenticação do servidor: a API continua compartilhando os registros da demonstração entre os clientes da mesma instância.

### Comunicação e atualização após CRUD

Exemplo real de criação/edição:

1. `TaskForm` recebe subjects/tasks e guarda os campos localmente.
2. Ao enviar, valida e chama a prop `onSubmit(body)`.
3. `TaskEditorPage` executa essa ação pelo hook de mutação e chama `saveTask` do Context.
4. O provider usa `tasksApi.create` ou `tasksApi.update` e aguarda 201/200.
5. Somente após o sucesso, atualiza o estado com o objeto devolvido pela API.
6. Os componentes consumidores recebem os dados novos. A página navega para a lista e mostra feedback de sucesso, sem recarregamento manual.

Na exclusão, `TaskList` envia a tarefa para `TasksPage` pela callback onDelete. A página abre `ConfirmModal`. Confirmar chama DELETE; apenas após 204 o Context remove o registro do estado. Em falha, o modal apresenta erro, volta a habilitar o botão e mantém o registro disponível.

Renomear matéria também atualiza o nome nas tarefas do cache compartilhado após a API confirmar. O banco continua sendo a fonte de verdade; recarregar a página consulta novamente os registros persistidos.

### Concorrência e limpeza

`useResource` usa useEffect e AbortController para cancelar consultas ao desmontar. Um contador identifica a consulta vigente e evita aplicar respostas antigas sobre dados novos. `useMutation` usa estado e uma ref de bloqueio para impedir envios simultâneos. O estado de loading é encerrado em finally, tanto no sucesso quanto no erro.

Refs também são usadas para foco em campos e no modal. Essa interação pontual com o DOM serve à acessibilidade; a interface e seus dados continuam declarados em JSX/estado.

## 6. API e configuração

Base padrão: `/api`. Configuração central em `frontend/src/services/api.js` através de `VITE_API_URL`. Variáveis VITE_ são públicas e não devem conter segredos.

| Recurso | Métodos consumidos pela interface |
| --- | --- |
| `/api/health` | GET usado pela hospedagem e pelo workflow de publicação. |
| `/api/tarefas` | GET e POST. |
| `/api/tarefas/:id` | GET individual, PATCH e DELETE. |
| `/api/materias` | GET e POST. |
| `/api/materias/:id` | PATCH e DELETE. GET individual continua disponível na API. |
| `/api/recomendacoes` | GET próprio, preservando o conteúdo estático anterior. |
| `/api/checkins` | GET de histórico e POST persistente. |

As chamadas HTTP não ficam espalhadas pelos componentes. `api.js` concentra Fetch, JSON, timeout de 12 segundos local/90 segundos para API HTTPS, erros de conexão, mensagens de validação e resposta 204. O prazo remoto permite o início do Render Free; mutações não são reenviadas automaticamente.

Em desenvolvimento, o navegador acessa Vite em `http://127.0.0.1:5173`; o proxy de `/api` encaminha ao backend em `http://127.0.0.1:3000`. No build servido pelo Express, front-end e API têm a mesma origem. CORS da Etapa 06 continua disponível para uma API em outra origem, com lista exata em `CORS_ORIGINS`.

O proxy usa `changeOrigin: false` para preservar Host e Origin do navegador. Essa configuração permite validar os envios no desenvolvimento sem desabilitar a verificação de origem do backend.

Não há fallback de CRUD para arrays locais nem chamadas ao JSONPlaceholder na aplicação React. Arrays de estado são resultados/cache da API, não substitutos do SQLite. Os parâmetros artificiais de erro das antigas páginas estão preservados no histórico; a nova aplicação testa falhas de HTTP/conexão diretamente nos testes de navegador.

## 7. Navegação e jornada obrigatória

| URL de interface | Tela |
| --- | --- |
| `/#/inicio` | Painel e check-ins. |
| `/#/tarefas` | Lista, filtros, status e exclusão. |
| `/#/tarefas/:id` | Detalhes consultados por GET individual. |
| `/#/nova-tarefa` | Formulário de criação. |
| `/#/tarefas/:id/editar` | Mesmo formulário, preenchido por GET individual. |
| `/#/materias` | Catálogo, cadastro, renomeação e remoção. |
| `/#/login` | Acesso demonstrativo preservado. |

A navegação por hash atende a estas telas sem depender de regras de rewrite de um servidor estático. Links HTML anteriores gerados no build encaminham para essas rotas e foram testados.

### Roteiro de apresentação

1. Abra Tarefas e confira os registros do banco.
2. Clique Detalhes para visualizar uma tarefa por GET individual.
3. Abra Nova tarefa, selecione uma matéria e cadastre uma atividade válida.
4. Observe o sucesso e o registro na lista sem recarregar.
5. Clique Editar. Altere título, descrição, matéria, prazo, prioridade ou status e salve.
6. Confira o novo conteúdo na lista e nos detalhes.
7. Clique Excluir; primeiro cancele para demonstrar a confirmação.
8. Abra novamente, confirme e observe o desaparecimento da tarefa.
9. Consulte o UUID na API: o retorno deve ser 404.

Os testes automatizados executaram essa jornada sobre Express e um arquivo SQLite isolado. `docs/evidencias/etapa-08/jornada-http.json` registra os objetos criados/atualizados, os métodos/status observados e a confirmação final 404.

## 8. Formulários e feedback

`TaskForm` verifica título de 3–100 caracteres, matéria cadastrada, descrição até 500 caracteres, data real, prazo não passado, enums e duplicidade. Na edição, envia apenas os campos alterados por PATCH. Isso permite editar uma tarefa atrasada sem reenviar um prazo antigo inalterado. Um envio sem mudanças apresenta informação em vez de PATCH vazio.

`SubjectForm` valida nome normalizado de 1–60 caracteres. A API confirma duplicidade e integridade. O formulário de check-in valida matéria, minutos inteiros entre 1 e 600 e observação até 180 caracteres. Formulários de acesso preservam as validações e o hash local da conta demonstrativa.

`Loading` e `ResourceState` são reutilizados em consultas de tarefas, matérias, detalhes, recomendações e histórico. Durante envio/edição/exclusão, os botões mostram estado de operação e ficam desabilitados. `Feedback` apresenta sucesso e erro de maneira integrada. Campos inválidos recebem indicação visual e foco quando aplicável.

Falhas cobertas: conexão indisponível, HTTP de erro, recurso ausente, POST/PATCH/DELETE com falha, dados inválidos, lista vazia e exclusão de matéria em uso. Ações não mostram sucesso antes da resposta da API. No erro de envio/edição, os campos são mantidos; no erro de exclusão, o registro continua na lista. Consultas oferecem Tentar novamente.

## 9. Execução reproduzível

Pré-requisitos: Node.js 24 ou superior com npm, Git e navegador moderno. O SQLite é o módulo nativo utilizado na Etapa 07; não é necessário instalar outro serviço de banco.

### Build completo servido pelo Express

Na raiz do repositório:

```bash
cd backend
npm ci
npm run db:init
npm run db:seed
cd ../frontend
npm ci
npm run build
cd ../backend
npm start
```

Abra `http://127.0.0.1:3000/`. `db:seed` é opcional; ele não duplica exemplos nem repõe registros excluídos. Um banco vazio funciona: cadastre a primeira matéria pela interface. O arquivo existente da Etapa 07 é mantido; nenhum comando acima apaga os dados.

### Desenvolvimento com dois terminais

Terminal 1, dentro de backend, depois da instalação:

```bash
npm run dev
```

Terminal 2, dentro de frontend:

```bash
npm run dev
```

Abra `http://127.0.0.1:5173/`. `frontend/.env.example` documenta VITE_API_URL, API_PROXY_TARGET e VITE_BASE_PATH. Copie para `frontend/.env` se precisar alterar os padrões. `backend/.env.example` mantém PORT, HOST, DATABASE_PATH e CORS_ORIGINS.

### Publicação

O workflow `.github/workflows/deploy-pages.yml` instala/testa o backend, testa/compila React e envia `frontend/dist`, com o base path do repositório. Sem VITE_API_URL, preserva o site anterior. Quando a variável está configurada, `frontend/scripts/check-api.js` verifica HTTPS, health check, listas e CORS antes de autorizar a publicação.

GitHub Pages não executa a API Express nem o banco. `render.yaml` define somente Render Free, sem disco, usando PostgreSQL persistente no Neon Free. DATABASE_URL permanece privada no backend, e VITE_API_URL recebe apenas o endereço público HTTPS da API. Não é contratado um plano pago nem informado cartão. O SQLite local continua disponível; os dados locais não são apagados ou enviados automaticamente. Instruções e limites em [publicacao.md](publicacao.md).

`npm run preview` serve somente o build estático e não fornece a API. A execução local completa continua disponível pelo Express. A versão online gratuita foi publicada no GitHub Pages, conectada ao Render Free e Neon Free e verificada por uma jornada CRUD real; a tag inicial etapa-08 e a identificação adicional etapa-08-gratuita estão no GitHub.

## 10. Testes e resultados reais

### Backend e validação

```bash
cd backend
npm test
cd ../frontend
npm test
```

Resultado observado: **19 testes do backend aprovados**, incluindo health/CORS, bloqueio de armazenamento efêmero, tradução de erros PostgreSQL e persistência SQLite com três processos reais; **3 testes do front-end aprovados**, cobrindo validação, edição parcial e filtros. Os testes locais não são apresentados como uma conexão PostgreSQL real; essa conexão é conferida separadamente na publicação.

### Testes no navegador

Dentro de frontend, após compilar o build:

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

O Playwright inicia automaticamente uma API na porta 3108 com banco SQLite temporário e seed. Ele não altera o arquivo de uso normal. A porta precisa estar livre. O teste cria registros próprios e usa respostas da API para verificar o estado no banco.

No ambiente desta entrega, os testes foram executados com Chrome instalado, definindo CHROME_PATH. A alternativa reproduzível em PowerShell é:

```powershell
$env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
npm run test:e2e
```

Resultado observado: **9 testes de navegador aprovados**:

1. Jornada completa React → API → SQLite, validação inicial, reload confirmando persistência e console sem erros no fluxo normal.
2. Loading, lista vazia, erro HTTP e retry.
3. Detalhes inexistentes, conexão interrompida e falha POST com campos preservados.
4. Edição inválida, falha PATCH e falha DELETE sem remover o registro.
5. CRUD de matérias, exclusão protegida, check-in, tema, menu e conta demonstrativa.
6. Compatibilidade dos quatro links HTML anteriores.
7. Layout desktop, incluindo criação, edição, detalhes e modal.
8. Mesmo fluxo no tablet.
9. Mesmo fluxo no smartphone.

Falhas controladas nos testes são reproduzidas por interceptação HTTP do Playwright; não são falhas encontradas no fluxo normal. Esses testes também verificam que mensagens e botões são restaurados. O backend mantém testes de falhas reais de persistência da Etapa 07.

O build de produção foi executado com sucesso. A verificação de persistência multiprocesso do backend continuou aprovada após a migração. O servidor e o banco não foram reconstruídos para simular a jornada.

Também foram verificados os dois modos de execução por navegador: build em Express na porta 3000 e desenvolvimento Vite na porta 5173. Em ambos, o formulário realizou POST 201 e a API confirmou DELETE 204 de um registro de teste, sem erros de execução React. Essa checagem utilizou banco isolado. O build com o base path do GitHub Pages também foi compilado e seus caminhos de assets conferidos.

### Responsividade e acessibilidade

Viewports verificados: **1440 × 900**, **768 × 1024**, **390 × 844**. Os testes navegam pelas cinco telas principais, detalhes e edição, verificando ausência de overflow horizontal da página e campos fora da largura disponível. Em cada tamanho, também verificam validação, mensagem de erro, loading, feedback após concluir uma tarefa, largura do modal, cancelamento por Escape e ciclo de foco por teclado.

O CSS preserva os breakpoints 64rem (tablet), 37.5rem (smartphone), 69.999rem/70rem (gaveta/sidebar). Tabelas ficam em cards no smartphone; no tablet podem rolar dentro do contêiner sem alargar a página. Formulários e botões se reorganizam verticalmente. Há labels, foco visível, aria-live, alertas e confirmação acessível.

## 11. Evidências

As capturas são reais, geradas durante os testes de navegador em `docs/evidencias/etapa-08/`. Loading e erro representam interações executadas com atrasos/falhas HTTP controlados pelo teste.

| Arquivo | Tela/ação | Requisito demonstrado |
| --- | --- | --- |
| `01-listagem.png` | Tarefas consultadas. | GET, estado e renderização da lista. |
| `02-detalhes.png` | Detalhes de tarefa existente. | GET individual e componente de detalhes. |
| `03-formulario-criacao.png` | Formulário preenchido. | Campos controlados e criação. |
| `04-criacao-sucesso.png` | Registro na lista e feedback. | POST 201 e atualização por Context. |
| `05-edicao.png` | Mesmo formulário com tarefa carregada. | Reutilização e estado inicial de edição. |
| `06-edicao-sucesso.png` | Título/prioridade atualizados. | PATCH e atualização da interface. |
| `07-exclusao-confirmacao.png` | Modal de confirmação. | Props/callbacks e seleção de registro. |
| `08-exclusao-sucesso.png` | Registro removido e estado vazio filtrado. | DELETE 204 e atualização. |
| `09-loading.png` | GET com atraso controlado. | Loading reutilizável. |
| `10-tratamento-erro.png` | Resposta 503 controlada. | Feedback e retry. |
| `desktop-tarefas.png` | 1440 × 900. | Layout desktop. |
| `tablet-tarefas.png` | 768 × 1024. | Layout tablet. |
| `smartphone-tarefas.png` | 390 × 844. | Layout mobile. |
| `jornada-http.json` | Dados e status efetivamente observados. | Integração, API própria e confirmação final 404. |
| `publicacao-gratuita-http.json` | 17 operações reais na API Render/Neon. | PostgreSQL, validação, vínculos e CRUD online. |
| `online-interface.json`, `online-crud.png` | Jornada executada na interface do Render. | Integração real e console sem erros. |
| `github-pages-interface.json`, `github-pages-online.png` | Jornada no endereço público do GitHub Pages. | CRUD/CORS e cinco telas nos três viewports, sem overflow. |

Para regenerar as evidências no PowerShell:

```powershell
cd frontend
$env:CAPTURE_EVIDENCE = "1"
npm run build
npm run test:e2e
```

Se usar Chrome em vez do Chromium instalado pelo Playwright, defina CHROME_PATH como na seção 10. As capturas full-page incluem o conteúdo completo da página; as três referências de viewport e o modal usam a área visível do navegador.

## 12. Matriz de requisitos

| Requisito | Implementação | Arquivo(s) | Como verificar |
| --- | --- | --- | --- |
| Componentização | Páginas, layout, formulários, lista e feedback separados. | App.jsx, components/, pages/ | Inspecionar imports e árvore de componentes. |
| Reutilização | TaskForm criação/edição; TaskDetails página/modal; UI compartilhada. | TaskForm.jsx, TaskDetails.jsx, ui.jsx | Comparar as duas rotas de formulário e painel/detalhes. |
| Comunicação | Props de dados e callbacks de ação. | TaskList.jsx, TasksPage.jsx, TaskEditorPage.jsx | onDelete, onStatus e onSubmit. |
| Gerenciamento de estado | useState, useEffect, useContext, useMemo e refs. | context/, hooks/, páginas | Seção 5 e código dos componentes. |
| API própria | Fetch central para Express/SQLite. | services/api.js | DevTools Network; jornada-http.json. |
| Loading | ResourceState e botões de operação. | ui.jsx, useResource.js, useMutation.js | Evidência 09 e teste de atraso. |
| Erros | Feedback, retry, campos mantidos, modal permanece. | ui.jsx e páginas | Evidência 10 e testes de falha POST/PATCH/DELETE. |
| Formulários | Campos controlados e validação. | TaskForm.jsx, SubjectForm.jsx, StudyPanel.jsx | Enviar vazio e valores inválidos. |
| Atualização após CRUD | Atualização do cache após confirmação da API. | StudyContext.jsx | Observar lista após salvar/excluir, sem F5. |
| Consulta | GET lista e filtros. | TasksPage.jsx, TaskList.jsx | Evidência 01. |
| Visualização | GET individual e detalhe/modal. | TaskDetailsPage.jsx, HomePage.jsx | Evidência 02; teste 404. |
| Criação | POST e inclusão da resposta no estado. | TaskEditorPage.jsx, StudyContext.jsx | Evidências 03/04. |
| Edição | GET de preenchimento e PATCH parcial. | TaskForm.jsx, TaskEditorPage.jsx | Evidências 05/06. |
| Exclusão | Confirmação e DELETE, remoção após 204. | TasksPage.jsx, ConfirmModal | Evidências 07/08. |
| Persistência | SQLite local preservado e PostgreSQL gratuito online. | backend/src/database/, repositories/ | Teste multiprocesso local e relatórios de CRUD/reload reais online. |
| Responsividade | CSS reaproveitado e ajustes React. | styles/ | Três testes de viewport e capturas. |

Os nomes de arquivos da matriz são relativos a frontend/src, salvo indicação de backend ou evidências.

## 13. Auditoria final

- [x] Framework ou biblioteca moderna implementada: React.
- [x] Escolha da tecnologia justificada.
- [x] Componentização.
- [x] Reutilização de componentes.
- [x] Comunicação entre componentes.
- [x] Gerenciamento de estado local e compartilhado.
- [x] Consumo da API própria.
- [x] Estados de carregamento.
- [x] Tratamento de erros e retry.
- [x] Formulários funcionais.
- [x] Validações implementadas e preservadas no backend.
- [x] Atualização da interface após confirmação do CRUD.
- [x] Consulta de registros.
- [x] Visualização de detalhes por GET individual.
- [x] Criação de registros.
- [x] Edição de registros com formulário reutilizado.
- [x] Exclusão de registros com confirmação.
- [x] Jornada completa funcionando.
- [x] Backend preservado.
- [x] Banco de dados e relacionamentos preservados.
- [x] Persistência real, inclusive após reinicialização.
- [x] Responsividade preservada nos três viewports.
- [x] Interface consistente, temas e cinco telas mantidos.
- [x] Componentes organizados.
- [x] Requisições centralizadas.
- [x] Documentação do framework.
- [x] Documentação do gerenciamento de estado.
- [x] Instruções de execução.
- [x] Roteiro de testes.
- [x] README atualizado e workflow de build preparado.
- [x] Ausência de erros no fluxo normal.
- [x] Evidências reais e relatório HTTP produzidos.

## 14. Registro da entrega

Branch real: main. Depois de revisar a entrega:

```bash
git status
git diff --check
git add .
git commit -m "Etapa 08 - Aplicacao final com framework front-end"
git push origin main
```

O git add registra também a movimentação dos arquivos anteriormente rastreados de src para legacy. Revise o status e não envie node_modules, frontend/dist, relatórios temporários, `.env` ou o banco local.

O documento oficial não define uma tag. O usuário solicitou a tag `etapa-08` para manter o padrão das entregas anteriores:

```bash
git tag etapa-08
git push origin etapa-08
```

Essa marcação identifica o commit final; não implica hospedagem da API em nuvem.
