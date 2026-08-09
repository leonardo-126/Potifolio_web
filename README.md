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

## Estrutura

| Caminho           | Conteúdo                                              |
| ----------------- | ----------------------------------------------------- |
| `src/lib/api.ts`  | Cliente HTTP da API, desembrulha o `data` dos resources |
| `src/types.ts`    | Tipos espelhando os resources da API                  |
| `src/hooks/`      | `useApi` — carrega um recurso com loading e erro       |
| `src/components/` | Uma seção por arquivo (hero, projetos, skills, etc.)  |

## Scripts

| Comando           | Descrição                            |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Servidor de desenvolvimento com HMR  |
| `npm run build`   | Type check e build de produção       |
| `npm run preview` | Serve o build local para conferência |
| `npm run lint`    | ESLint                               |
