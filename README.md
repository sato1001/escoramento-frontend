# escoramento-frontend

Interface web em Next.js (App Router), React, TypeScript e Tailwind CSS para criação e acompanhamento de solicitações de locação de equipamentos e painel administrativo (Escoramento.com).

## Stack
* Next.js 15 (App Router)
* React 19
* TypeScript (modo estrito)
* Tailwind CSS

## Pré-requisitos
* Node.js 20+ e npm
* `escoramento-backend` em execução

## Instalação
```bash
npm install
cp .env.example .env.local
```

## Variáveis de ambiente e URL da API
Edite `.env.local` e configure a URL do backend:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Execução em desenvolvimento
```bash
npm run dev
```
Acesse `http://localhost:3000`.

## Build e verificações
```bash
npm run typecheck
npm run build
```

## Fluxos principais
1. **Nova Solicitação (`/`)**: Formulário público com upload de até 5 arquivos (PDF, PNG, JPEG) e exibição do `protocolCode` + `lookupToken` após confirmação do backend.
2. **Consulta Pública (`/consulta`)**: Consulta segura de status informando protocolo/ID e token.
3. **Área Administrativa (`/admin` e `/admin/requests/[id]`)**: Login JWT, listagem com paginação no servidor e filtro por status, edição de dados, transição de status guiada pelas transições permitidas retornadas pelo backend e gerenciamento de documentos com acesso via URL temporária.

## Decisões técnicas
* **Separação por funcionalidades (`features/`)**: `requests`, `documents` e `auth` separados da camada de transporte (`lib/api/client.ts`).
* **Autoridade no backend**: O frontend não replica regras de transição de status nem validações de segurança como barreira definitiva; botões de transição são renderizados com base em `allowedNextStatuses` retornado pela API.
* **Autenticação simples**: Token JWT armazenado em `localStorage` no navegador para o painel administrativo de demonstração.

## Uso de IA
* Ferramenta utilizada: assistente de código integrado ao ambiente de desenvolvimento para criação da estrutura Next.js, componentes de interface e integração tipada com a API.
* Validação: verificações de TypeScript (`npm run typecheck`) e build de produção (`npm run build`) executadas após as alterações.

## Limitações conhecidas
* Sem suíte de testes E2E automatizada (Playwright/Cypress) no frontend; a validação funcional foi garantida via build estrito de TypeScript/Next.js e testes de API no backend.
* Sessão administrativa mantida em `localStorage` (em um cenário de produção multiusuário, recomenda-se cookie `HttpOnly` emitido pelo backend/BFF).
