# Portfolio Web

Frontend do portfólio pessoal de Leonardo , em React + TypeScript com
Vite. Consome a API em [`../Potifolio_api`](../Potifolio_api).

## Requisitos

- Node.js 20+

## Rodando localmente

```bash
npm install
cp .env.example .env
npm run dev
```

O site sobe em `http://localhost:5173` e espera a API em `VITE_API_URL`
(padrão `http://localhost:8000/api`) — suba a API antes, senão as seções
mostram erro de carregamento.

## Rotas

| Rota                   | Conteúdo                                    |
| ---------------------- | ------------------------------------------- |
| `/`                    | O portfólio                                 |
| `/projetos/:slug`      | Página de um projeto publicado              |
| `/login`               | Entrada do painel                           |
| `/admin`               | Perfil (aba inicial do painel)              |
| `/admin/projetos`      | Projetos, inclusive rascunhos               |
| `/admin/skills`        | Tecnologias                                 |
| `/admin/experiencias`  | Linha do tempo profissional                 |
| `/admin/mensagens`     | Caixa de entrada do formulário de contato   |

Tudo sob `/admin` exige sessão; sem ela, `RequireAuth` manda para `/login` e
guarda o destino para voltar depois de autenticar.

## Painel

A sessão é um token do Sanctum guardado em `localStorage` e enviado no
cabeçalho `Authorization`. Na primeira carga, o `AuthProvider` valida o token
contra `GET /api/me` — assim um token revogado não abre o painel só para
falhar em cada requisição depois. Qualquer 401 numa rota autenticada dispara um
evento que derruba a sessão na hora.

As credenciais são criadas pelo backend; veja "Acesso ao painel" no README da
API.

## Estrutura

| Caminho             | Conteúdo                                                |
| ------------------- | ------------------------------------------------------- |
| `src/lib/api.ts`    | Cliente HTTP da API, desembrulha o `data` dos resources |
| `src/types.ts`      | Tipos espelhando os resources da API                    |
| `src/hooks/`        | `useApi` — carrega um recurso com loading e erro         |
| `src/components/`   | Uma seção por arquivo (hero, projetos, skills, etc.)    |
| `src/auth/`         | Contexto de sessão e guarda de rota                     |
| `src/pages/`        | Uma página por rota                                     |
| `src/pages/admin/`  | Telas do painel e os controles de formulário            |

## Scripts

| Comando           | Descrição                            |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento com HMR  |
| `npm run build`   | Type check e build de produção       |
| `npm run preview` | Serve o build local para conferência |
| `npm run lint`    | ESLint                               |
