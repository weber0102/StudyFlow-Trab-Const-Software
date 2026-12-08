# Publicação da Etapa 08 com API e SQLite persistente

O GitHub Pages entrega React. O Render executa a API Express e mantém o SQLite em disco persistente. Os contratos e o modelo de dados das etapas anteriores continuam os mesmos.

## Configuração revisável

O arquivo [render.yaml](../render.yaml) define:

| Item | Valor |
| --- | --- |
| Serviço | studyflow-api, runtime Node.js 24.22.3 |
| Plano | Starter, pago |
| Disco | 1 GB, montado em /var/data |
| Banco | /var/data/studyflow.sqlite |
| Rede | HOST=0.0.0.0 e PORT fornecida pelo Render |
| CORS | Somente https://weber0102.github.io, além da mesma origem |
| Build | Instala backend/frontend e compila React |
| Início | npm start --prefix backend |
| Saúde | GET /api/health consulta a tabela de migrações |
| Atualização | Deploy a cada commit na main |

Este arquivo não cria um serviço sozinho. A aplicação do Blueprint depende de acesso ao Render e confirmação do custo. Na consulta de 08/12/2026, a referência era US$ 7/mês para o serviço e US$ 0,25/mês por GB de disco, base de US$ 7,25/mês para esta configuração, sujeita a impostos, uso adicional e preços exibidos na conta. Não se deve aplicar sem aprovação do titular.

Referências: [Express no Render](https://render.com/docs/deploy-node-express-app), [discos persistentes](https://render.com/docs/disks), [preços](https://render.com/pricing) e [referência de preços de instância/disco](https://render.com/hosting/ghost).

## Publicar o backend

1. Conecte a conta Render ao repositório GitHub e abra um novo Blueprint usando este repositório e a branch main.
2. Confira serviço Starter e disco de 1 GB. Autorize os custos somente depois de revisar o resumo.
3. Aplique o Blueprint. O build precisa finalizar e o health check ficar saudável.
4. Copie a URL HTTPS efetivamente atribuída ao serviço. Não presuma que o nome solicitado estará disponível.
5. Abra a URL com `/api/health`; a resposta esperada é `{"status":"ok","database":"sqlite"}`.

O mesmo serviço também oferece o build React na raiz. O banco é criado/migrado no primeiro início, com as mesmas tabelas da Etapa 07. Um banco novo começa vazio; cadastre a primeira matéria e tarefa pela interface. O seed de demonstração é opcional, via `npm run db:seed --prefix backend` no ambiente do serviço. O arquivo local não é enviado automaticamente ao servidor nem ao GitHub.

O disco deve permanecer associado ao serviço. Um plano gratuito com filesystem efêmero não mantém o SQLite entre reinícios e deploys. Para preservar os dados do servidor, não exclua o serviço/disco; mantenha backups do arquivo com o processo parado.

## Conectar o GitHub Pages

1. No repositório, abra Settings → Secrets and variables → Actions → Variables.
2. Crie ou atualize `VITE_API_URL` com a URL HTTPS real do Render terminada em `/api`.
3. Execute novamente o workflow Publicar StudyFlow no GitHub Pages ou envie um novo commit na main.
4. O workflow testa a API/banco e React, compila o frontend e executa `npm run check:api`.
5. O verificador consulta health, matérias e tarefas com a origem do Pages, exige HTTP 200, formato correto e cabeçalho CORS exato.
6. Somente depois dessas verificações o artefato é enviado e o site publicado.

Sem a variável configurada, o workflow mantém o site anterior e registra a pendência no resumo. Uma API indisponível ou com CORS incorreto interrompe a publicação, preservando a versão existente.

## Conferir a entrega online

1. Abra o Pages e confira na aba Network se GET tarefas/matérias aponta ao Render.
2. Cadastre uma matéria com nome exclusivo para o teste.
3. Crie uma tarefa, abra detalhes, edite e recarregue para verificar persistência.
4. Cancele uma exclusão; depois confirme e confira a remoção.
5. Remova a matéria criada para o teste, depois de remover sua tarefa.
6. Reinicie o serviço e confira que os demais registros continuam disponíveis.
7. Verifique o console e os tamanhos 1440 × 900, 768 × 1024 e 390 × 844.

O login continua demonstrativo/local. A API não isola registros por aluno; o servidor mantém o conjunto compartilhado apresentado no trabalho.

## Versão

A entrega é registrada na main com a tag solicitada `etapa-08`. A existência da tag identifica o código; o status do workflow e o health check confirmam a publicação e a API separadamente.
