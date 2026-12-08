# StudyFlow

Aplicação acadêmica para organizar matérias, tarefas, prazos e sessões de estudo. A versão final usa **React + Vite → API REST Express → banco relacional**, aproveitando as oito etapas do projeto. O SQLite local foi preservado; a publicação gratuita utiliza PostgreSQL no Neon Free.

## Entrega final — Etapa 08

A entrega final, incluindo a publicação gratuita, está identificada pela tag [etapa-08](https://github.com/weber0102/StudyFlow-Trab-Const-Software/tree/etapa-08).

A interface foi componentizada em React, com estado local/compartilhado e comunicação com a API própria. A jornada **consultar → visualizar → criar → editar → excluir** funciona pela interface e grava as operações no banco. A edição completa de tarefas reutiliza o formulário de criação.

A identidade visual, logos clara/escura, menu recolhível, navegação mobile, filtros, indicadores, matérias, check-ins e acesso demonstrativo foram preservados. A implementação anterior foi arquivada em `legacy/etapa-07/`; a aplicação ativa está em `frontend/`.

## Funcionalidades

- Painel com pendências, concluídas, próximo prazo, próximas tarefas e matérias.
- Cadastro, detalhes por GET individual, edição de todos os campos, conclusão/reabertura e exclusão de tarefas.
- Pesquisa por título, matéria/descrição, filtros e ordenação.
- Confirmação acessível de exclusão e atualização da lista após resposta da API.
- CRUD de matérias com renomeação e integridade referencial.
- Bloqueio da exclusão de matérias vinculadas a tarefas ou check-ins.
- Recomendações e check-ins pela API própria, com histórico persistente.
- Loading, mensagens de sucesso/erro e retry, sem simular CRUD local.
- Tema claro/escuro persistido e layout para desktop, tablet e smartphone.
- Conta demonstrativa local compatível com a versão anterior.

## Tecnologias e dependências

- React/React DOM 19.3.1, Vite 8.4.1 e plugin React 6.3.1.
- HTML semântico, CSS com variáveis, Grid, Flexbox e media queries.
- Context, hooks, props, callbacks, Fetch e async/await.
- Node.js 24+, Express 5.3.0, SQLite nativo (`node:sqlite`) local e pg 8.23.1 para PostgreSQL online.
- Testes nativos do Node e Playwright 1.65.2 para a interface.
- Dependências com versões reproduzíveis nos dois package-lock.json.

## Executar a aplicação completa

Pré-requisitos: Node.js 24 ou superior com npm, Git e navegador moderno. Não é necessário instalar um servidor de banco separado.

Clone o projeto e entre na pasta:

```bash
git clone https://github.com/weber0102/StudyFlow-Trab-Const-Software.git
cd StudyFlow-Trab-Const-Software
```

Instale o backend, prepare o banco e compile a interface:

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

Abra **http://127.0.0.1:3000/**. O Express serve o build React e a API na mesma origem.

`db:seed` é opcional: insere três matérias e seis tarefas de demonstração uma única vez. Sem seed, cadastre a primeira matéria em Matérias. O banco existente da Etapa 07 é preservado; nenhum comando acima limpa ou recria os registros.

`backend/data/studyflow.sqlite` armazena matérias, tarefas e check-ins. `npm run db:check`, dentro de backend, verifica integridade, vínculos e totais.

## Desenvolvimento com Vite

Depois de instalar as dependências, use dois terminais:

Terminal 1, dentro de backend:

```bash
npm run dev
```

Terminal 2, dentro de frontend:

```bash
npm run dev
```

Abra **http://127.0.0.1:5173/**. Vite encaminha /api ao backend da porta 3000. Para acessar o build sem Vite, utilize a execução completa da seção anterior. `npm run preview` é uma inspeção estática do build e não fornece a API.

## Configuração

Copie os exemplos apenas se precisar alterar os padrões:

| Arquivo | Variáveis |
| --- | --- |
| `backend/.env.example` → `backend/.env` | PORT, HOST, DATABASE_PATH, CORS_ORIGINS e, opcionalmente, DATABASE_URL/REQUIRE_EXTERNAL_DATABASE para PostgreSQL. |
| `frontend/.env.example` → `frontend/.env` | VITE_API_URL, API_PROXY_TARGET e VITE_BASE_PATH. |

A API tem base padrão `/api`. Para um servidor remoto, configure VITE_API_URL com o endereço HTTPS terminado em /api e libere a origem exata no CORS do backend. Variáveis VITE_ são públicas e nunca devem conter segredos.

O arquivo SQLite, os journals, node_modules, o build e os arquivos .env locais estão fora do Git.

## Telas e jornada de apresentação

| Rota | Tela |
| --- | --- |
| `/#/inicio` | Painel, próximas tarefas, recomendações e check-in. |
| `/#/tarefas` | Listagem, busca, filtros, ordenação, status e exclusão. |
| `/#/tarefas/:id` | Detalhes consultados da API. |
| `/#/nova-tarefa` | Criação validada. |
| `/#/tarefas/:id/editar` | Edição preenchida e PATCH dos campos alterados. |
| `/#/materias` | Cadastro, renomeação e remoção protegida. |
| `/#/login` | Acesso demonstrativo. |

1. Abra Tarefas e consulte os registros.
2. Clique Detalhes para visualizar uma tarefa.
3. Cadastre uma atividade em Nova tarefa e observe sua inclusão automática na lista.
4. Clique Editar, altere os dados e salve. Confira a mensagem e o registro atualizado.
5. Clique Excluir, demonstre o cancelamento e depois confirme.
6. Confira a remoção da lista e o retorno 404 no GET do UUID excluído.
7. No painel, abra uma próxima tarefa pelo botão ↗; isso não altera seu status.
8. Teste matérias, check-ins, tema e menu nos três tamanhos de tela.

As URLs HTML antigas são redirecionadas pelo build para a mesma aplicação React.

## Endpoints da API

| Recurso | Operações |
| --- | --- |
| /api/health | GET, disponibilidade do banco. |
| /api/tarefas | GET, POST. |
| /api/tarefas/:id | GET, PATCH, DELETE. |
| /api/materias | GET, POST. |
| /api/materias/:id | GET, PATCH, DELETE. |
| /api/checkins | GET, POST. |
| /api/recomendacoes | GET. |

Os contratos, códigos HTTP, validações e restrições estão nas documentações das Etapas 06/07. O modelo relacional continua em [docs/banco/modelo.md](docs/banco/modelo.md).

## Testes e evidências

```bash
cd backend
npm test
cd ../frontend
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Resultados verificados na entrega: **19 testes backend, 3 testes de lógica do front-end e 9 testes de navegador aprovados**. O backend inclui health check, CORS, bloqueio de SQLite efêmero na hospedagem, respostas de erro PostgreSQL e persistência local entre três processos reais. O navegador cobre jornada CRUD, falhas, lista vazia, validações, links antigos, funcionalidades preservadas e viewports 1440 × 900, 768 × 1024 e 390 × 844. A conexão PostgreSQL real é conferida separadamente na publicação.

Os testes de navegador iniciam uma API isolada na porta 3108 e um banco temporário; não alteram o banco de uso normal. Para usar Chrome instalado, defina CHROME_PATH; para gerar capturas, defina CAPTURE_EVIDENCE=1 antes do teste. Instruções completas em [docs/etapa-08.md](docs/etapa-08.md).

Há 13 capturas da implementação e evidências adicionais de publicação em `docs/evidencias/etapa-08/`. O relatório `github-pages-interface.json` registra CRUD real no Pages, API conectada ao Neon, console sem erros e cinco telas nos três viewports, sem overflow horizontal. A coleção Postman da Etapa 07 continua disponível para testar o backend independentemente da interface.

## Estrutura do repositório

```text
├── frontend/                 # aplicação React + Vite e testes de navegador
│   ├── public/assets/        # logos e recomendações existentes
│   ├── src/components/       # componentes reutilizáveis e de domínio
│   ├── src/pages/            # páginas e coordenação de ações
│   ├── src/context/          # tarefas, matérias e sessão compartilhadas
│   ├── src/hooks/            # consultas, envios e navegação
│   ├── src/services/         # HTTP central e acesso demonstrativo
│   ├── src/styles/           # CSS reaproveitado e ajustes React
│   └── test/                 # validações e E2E com banco isolado
├── backend/                  # API, validações, repositories e SQLite
├── legacy/etapa-07/          # interface histórica; não é servida
├── docs/                     # etapas, modelo, coleções e evidências
├── tests/README.md           # mapa de testes
└── .github/workflows/        # testes e build para GitHub Pages
```

## Publicação e limites

O workflow do GitHub Pages testa e compila a aplicação React. Publica somente `frontend/dist`, depois de verificar a API e o CORS. O endereço público do projeto é [StudyFlow](https://weber0102.github.io/StudyFlow-Trab-Const-Software/), cuja versão depende do último deploy concluído.

**Pages não executa a API Node nem o banco.** `render.yaml` prepara somente Render Free, sem disco ou cartão, conectado ao Neon Free. DATABASE_URL é privada e pertence exclusivamente ao backend. A variável pública VITE_API_URL conecta o Pages ao endereço HTTPS da API. Sem essa variável, o workflow mantém o site anterior; com ela, verifica health, listas e CORS antes de publicar. Consulte [publicação gratuita](docs/publicacao.md) para configuração, limites e testes.

O login é demonstrativo/local e não protege as rotas da API. Os registros são compartilhados entre clientes da mesma instância; não há isolamento por aluno. Preferências e sessão permanecem no navegador. Dados locais antigos não são migrados nem apagados automaticamente.

API gratuita publicada: [health check PostgreSQL](https://studyflow-api-46ku.onrender.com/api/health). A jornada real de criação/consulta/edição/exclusão foi verificada por HTTP e pela interface no Render, com remoção dos registros de teste e console sem erros. Evidências em `docs/evidencias/etapa-08/publicacao-gratuita-http.json`, `online-interface.json` e `online-crud.png`.

Para backup simples, pare o backend e copie o arquivo SQLite. A persistência depende de manter esse arquivo/disco.

## Documentação

- [Proposta da Etapa 01](docs/proposta.md)
- [Etapa 02](docs/etapa-02.md)
- [Etapa 03](docs/etapa-03.md)
- [Etapa 04](docs/etapa-04.md)
- [Etapa 05](docs/etapa-05.md)
- [Etapa 06](docs/etapa-06.md)
- [Etapa 07](docs/etapa-07.md)
- [Etapa 08 e matriz final](docs/etapa-08.md)
- [Publicação com API e disco persistente](docs/publicacao.md)
- [Modelo do banco](docs/banco/modelo.md)
- [Coleção Postman Etapa 07](docs/postman/etapa-07.postman_collection.json)
- [Coleção Postman Etapa 06](docs/postman/etapa-06.postman_collection.json)
- [Arquitetura e decisões](docs/arquitetura.md)

Os documentos anteriores descrevem suas respectivas entregas; os caminhos originais do front-end podem ser consultados nas tags e no arquivo histórico. A execução atual segue este README e a documentação da Etapa 08.

## Autor

Weber Filho — Disciplina de Tecnologia e Construção de Software
