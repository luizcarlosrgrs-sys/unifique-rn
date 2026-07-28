# Unifique RN — Sistema de Gestão de Vendas e Comissionamento

Backend real em Node.js + Express, com autenticação por token (JWT), senhas
criptografadas (bcrypt) e banco de dados próprio em arquivo (`data/db.json`),
mais um frontend em HTML/JS puro que consome a API.

## Rodando localmente

```bash
npm install
npm start
```

Acesse `http://localhost:3000`. No primeiro início, o sistema cria automaticamente
o arquivo `data/db.json` com dados de exemplo e os seguintes acessos:

| Perfil     | Login      | Senha     |
|------------|------------|-----------|
| Admin      | admin      | admin123  |
| Gerente    | marcia     | 123456    |
| Gerente    | luiz       | 123456    |
| Consultor  | geraldo    | 123456    |
| Consultor  | johannys   | 123456    |
| Consultor  | fran       | 123456    |
| Consultor  | ana        | 123456    |
| Consultor  | andressa   | 123456    |

**Troque essas senhas assim que possível** (pelo próprio painel do Admin, ou
editando/recriando os usuários).

## Publicando online (passo a passo)

Este é um app Node.js comum — qualquer host que rode Node serve. O ponto de
atenção é que o "banco de dados" fica salvo em `data/db.json`, então o host
escolhido precisa manter esse arquivo entre reinícios (**disco persistente**).

### Opção recomendada: Render.com

1. Crie uma conta em https://render.com e um repositório no GitHub com este projeto.
2. No Render, clique em **New > Web Service** e conecte o repositório.
3. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. Em **Environment**, adicione a variável `JWT_SECRET` com um valor aleatório
   forte (ex.: gere com `openssl rand -hex 32`).
5. Em **Disks**, adicione um disco persistente (ex.: 1 GB) montado no caminho
   `/opt/render/project/src/data` — isso garante que `db.json` não seja perdido
   a cada deploy. *(Discos persistentes exigem um plano pago do Render; no
   plano gratuito o arquivo pode ser perdido quando o serviço reinicia.)*
6. Deploy. Sua URL pública será algo como `https://unifique-rn.onrender.com`.

### Alternativa: Railway.app

1. Crie um projeto em https://railway.app e conecte o repositório GitHub.
2. Railway detecta o Node.js automaticamente (`npm install` + `npm start`).
3. Adicione um **Volume** e monte-o na pasta `data/` do projeto, para persistir
   o `db.json` entre deploys.
4. Configure a variável de ambiente `JWT_SECRET`.
5. Deploy — Railway fornece uma URL pública automaticamente.

### Evolução futura (opcional)

Para uma carga maior de usuários/dados, a camada de acesso a dados está isolada
em `db.js` — é possível substituir o arquivo JSON por um banco de dados de
verdade (PostgreSQL, MySQL etc.) sem alterar as rotas, apenas trocando as
funções `read()`/`write()` por consultas ao banco.

## Estrutura do projeto

```
server.js              -> ponto de entrada, monta as rotas
db.js                  -> acesso aos dados (arquivo JSON) + seed inicial
utils.js                -> cálculo de KPIs, projeções, metas
middleware/auth.js      -> login (JWT) e permissões por perfil
routes/auth.js          -> POST /api/auth/login
routes/cadastros.js     -> CRUD de gerentes e vendedores (somente Admin)
routes/vendas.js        -> vendas, KPIs, ranking
routes/outros.js        -> comissões, contestações, histórico mensal
public/index.html       -> frontend (login + telas dos 3 perfis)
data/db.json            -> "banco de dados" (gerado automaticamente)
```

## Segurança implementada

- Senhas nunca são salvas em texto puro (hash bcrypt).
- Cada rota valida o token JWT e o papel do usuário (`admin` / `gerente` / `vendedor`).
- Um gerente só enxerga/edita dados da própria equipe.
- Um consultor só enxerga/edita as próprias vendas e a própria comissão.
- Troque o `JWT_SECRET` padrão antes de ir para produção.
