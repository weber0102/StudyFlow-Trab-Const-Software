# Publicação gratuita da Etapa 08

Arquitetura: **React no GitHub Pages → API Express no Render Free → PostgreSQL no Neon Free**. Localmente, o SQLite da Etapa 07 continua funcionando. Nenhum plano pago, disco pago ou cartão deve ser utilizado.

## Persistência e configuração

O filesystem do Render Free é efêmero; o banco online fica no Neon Free. O SQLite existente não é removido, convertido ou enviado automaticamente à nuvem. Cada ambiente mantém seus próprios registros. Endpoints, IDs UUID, JSON, validações e relacionamentos foram preservados.

`backend/src/repositories/postgres.repositories.js` contém SQL parametrizado. Services e controllers aguardam os drivers assíncronos; os repositories SQLite existentes continuam disponíveis. `backend/src/database/postgres.js` aplica a migration PostgreSQL em transação, usa pooling e TLS com validação de certificado.

| Configuração em render.yaml | Valor |
| --- | --- |
| Serviço | studyflow-api, Node.js 24.22.3 |
| Plano | Free, sem disco |
| Banco | DATABASE_URL privada do Neon |
| Proteção | REQUIRE_EXTERNAL_DATABASE=true impede SQLite efêmero na nuvem |
| Rede | HOST=0.0.0.0 e PORT do Render |
| CORS | https://weber0102.github.io e mesma origem do serviço |
| Fuso | America/Sao_Paulo |
| Build | npm ci --prefix backend && npm ci --prefix frontend --include=dev && npm run build --prefix frontend |
| Início | npm start --prefix backend |
| Saúde | GET /api/health retorna status ok e database postgresql |

O serviço pago inicialmente considerado não foi criado. Não aplique o Blueprint da primeira revisão da tag etapa-08, que previa disco pago: utilize a branch main atual.

## Conectar o Neon Free e Render Free

1. Entre no Neon, mantenha o plano Free e crie um projeto exclusivo para StudyFlow, sem cartão.
2. Copie a conexão com pooling para a variável privada DATABASE_URL do Render. Não coloque essa conexão no chat, Git, VITE_API_URL ou capturas.
3. No Render, abra New → Blueprint e selecione a branch main deste repositório.
4. Confira plan: free e ausência de disk/outros recursos. Informe DATABASE_URL no campo privado solicitado pelo Blueprint.
5. Se aparecer pedido de cartão ou custo, interrompa: esta configuração deve ser gratuita.
6. Acompanhe o build e o health check. Copie a URL HTTPS efetivamente atribuída.
7. Consulte /api/health. A resposta online esperada é {"status":"ok","database":"postgresql"}.

A migration `backend/src/database/migrations/001-postgres.sql` mantém matérias 1:N tarefas e matérias 1:N check-ins, UUID, UNIQUE, NOT NULL, CHECK e ON DELETE RESTRICT. Reiniciar não recria as tabelas. O banco começa vazio; cadastre a primeira matéria pela interface. O seed local não é executado no PostgreSQL.

O Render também entrega React na raiz. Um repositório público sem integração com o Git provider pode exigir sincronização/deploy manual; não presuma auto-deploy sem verificar a conexão.

## Conectar o Pages

1. No GitHub, abra Settings → Secrets and variables → Actions → Variables.
2. Defina VITE_API_URL com a URL pública HTTPS do Render terminada em /api, sem senha de banco.
3. Execute Publicar StudyFlow no GitHub Pages.
4. O workflow testa API/SQLite e React, compila e executa npm run check:api.
5. HTTPS, health, listas JSON e CORS precisam ser aprovados antes da publicação.

Sem VITE_API_URL, o site anterior é mantido. Uma API indisponível ou CORS incorreto interrompe a publicação. O health inicial espera até 90 segundos para permitir o início gratuito.

## Limites e demonstração

Na consulta de 08/12/2026, Render Free suspende a API após 15 minutos sem tráfego e pode levar cerca de um minuto para reiniciar. O cliente HTTPS espera até 90 segundos, mantendo loading/erro/retry. Mutações não são reenviadas automaticamente. Abra a aplicação antes da apresentação.

Neon Free não exige cartão nem prazo de avaliação, mas possui cotas de armazenamento, computação e tráfego. Mantenha ambos no plano Free e sem cartão. Se as cotas acabarem, aguarde a renovação; não faça upgrade. Não foram adicionados pings artificiais para impedir a suspensão.

Referências: [Render Free](https://render.com/docs/free), [Neon Free](https://neon.com/pricing) e [planos Neon](https://neon.com/docs/introduction/plans).

## Conferir a jornada online

Crie uma matéria e tarefa exclusivas de teste; visualize, edite, recarregue, cancele uma exclusão e depois confirme. Remova os registros criados para o teste e reinicie a API para conferir persistência. Verifique console e os três viewports. O login continua demonstrativo/local; os registros da instância são compartilhados.

## Versão

O commit inicial React e a tag etapa-08 já foram enviados. A adaptação gratuita continua na main. A tag identifica o código; o workflow e /api/health confirmam a publicação separadamente.

A versão gratuita verificada é identificada adicionalmente por `etapa-08-gratuita`, preservando a tag inicial sem reescrever o histórico.

## Verificações executadas em 08/12/2026

- API real: https://studyflow-api-46ku.onrender.com/api, health com PostgreSQL.
- Render mostrou plano Free; Neon mostrou Free plan e expiração Never.
- Auditoria HTTP real aprovou 17 operações, incluindo CRUD, duplicidade, validação e proteção de vínculos. Registros temporários removidos. Relatório: `evidencias/etapa-08/publicacao-gratuita-http.json`.
- Jornada pela interface publicada no Render aprovada: cadastro de matéria/tarefa, detalhes, edição, reload, confirmação/cancelamento e exclusão. Sem erros de console. Relatório: `evidencias/etapa-08/online-interface.json`, captura `online-crud.png`.
- A publicação do Pages usa jobs separados de build/deploy e nome de artefato por execução/tentativa para evitar indisponibilidade imediata e duplicidade após retry.
- O Pages foi publicado e verificado em https://weber0102.github.io/StudyFlow-Trab-Const-Software/. Cadastro de matéria/tarefa, detalhes, edição, reload e exclusão funcionaram pela API real, com console sem erros. Cinco telas foram verificadas em 1440 × 900, 768 × 1024 e 390 × 844, sem overflow horizontal. Registros temporários removidos. Evidências: `github-pages-interface.json` e `github-pages-online.png`.
