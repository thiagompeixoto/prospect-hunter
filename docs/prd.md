# Prospect Hunter — Product Requirements Document (PRD)

## Goals and Background Context

### Goals

- **Automatizar a prospecção de leads** eliminando busca manual em Instagram e LinkedIn via Apify
- **Centralizar dados de prospects** em armazenamento JSON local estruturado e consultável
- **Gerar mensagens personalizadas com IA** usando Gemini API para abordagem individualizada por perfil
- **Visualizar pipeline de prospecção** via dashboard web com status de leads e mensagens geradas
- **Acelerar o ciclo de aquisição de clientes** para o pipeline mktops-thiago (meta: 3 projetos em 90 dias)

### Background Context

O operador Thiago atua como consultor de processos para PMEs B2B, com um pipeline validado de 6 fases (Intake → PEMM → Constraints → SOPs → ROI → Case Study). O gargalo atual está na **fase zero: encontrar e abordar prospects**. A prospecção hoje é manual — buscar perfis um a um, analisar relevância, e redigir mensagens personalizadas — consumindo ~5h/semana que deveriam ir para entrega de valor. Com CAC alvo de R$0-200 (outreach orgânico), a automação da prospecção é o multiplicador mais direto para atingir a meta de 3 clientes em 90 dias. O sistema usa tecnologias de custo zero ou baixo: Apify (scraping), Gemini API (geração de texto), e JSON local (sem infraestrutura de banco de dados).

### Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-03-17 | 0.1 | Initial draft | Morgan (PM) |
| 2026-03-17 | 0.2 | Added Out of Scope, Future Enhancements, User Flow, NFR7, Checklist Results | Morgan (PM) |
| 2026-03-17 | 0.3 | Architect review: Apify SDK→REST API, added Vercel deploy, storage strategy updated | Aria (Architect) |

---

## Out of Scope (v1)

Os seguintes itens estão **explicitamente fora do escopo** desta versão:

- **Envio automático de mensagens** — Não haverá envio automatizado de DMs (Instagram) ou InMails (LinkedIn). O operador copia a mensagem e envia manualmente. Razão: viola ToS das plataformas e risco de ban da conta
- **Multi-user / Multi-tenant** — Sistema para operador único. Sem login, permissões, ou suporte a múltiplos usuários
- **Autenticação / Authorization** — Aplicação local sem auth. Sem OAuth, JWT, ou session management
- ~~**Deploy cloud**~~ — _(Removido: deploy via Vercel agora está no escopo v1)_
- **Integração com CRM** — Sem integração com HubSpot, Pipedrive, ou qualquer CRM externo. Export CSV é a ponte para uso externo
- **Banco de dados** — Sem PostgreSQL, Supabase, MongoDB, ou qualquer DB. Storage é 100% JSON local
- **Scraping customizado** — Não serão criados Apify Actors customizados. Apenas Actors existentes no Apify Store
- **Analytics avançado** — Sem gráficos complexos, dashboards de BI, ou relatórios exportáveis além de CSV
- **Notificações** — Sem push notifications, e-mail alerts, ou webhooks
- **Mobile app** — Sem app nativo. Dashboard web responsivo cobre consultas mobile

## Future Enhancements (v2+)

Itens planejados para versões futuras, após validação do MVP:

| Enhancement | Versão | Motivação |
|-------------|--------|-----------|
| Migração para Supabase | v2 | Escalabilidade acima de 500 leads, queries complexas, backup automático |
| Envio semi-automático via API | v2 | Após validar taxa de resposta das mensagens geradas, com rate limiting e confirmação |
| Integração CRM (HubSpot/Pipedrive) | v2 | Unificar pipeline de prospecção com pipeline de vendas |
| Múltiplas campanhas | v2 | Segmentar prospecção por nicho/oferta diferente |
| Agendamento de scraping | v2 | Cron jobs para coleta automática periódica |
| A/B testing de mensagens | v3 | Comparar performance de templates diferentes |
| Analytics com dashboards de conversão | v3 | Métricas avançadas de funil com trends temporais |
| Multi-user com permissões | v3 | Escalar para equipe de prospecção |

---

## Requirements

### Functional Requirements

- **FR1:** O sistema deve buscar perfis de prospects no Instagram usando Apify Actors, coletando: nome, bio, seguidores, link do perfil, e-mail (se disponível)
- **FR2:** O sistema deve buscar perfis de prospects no LinkedIn usando Apify Actors, coletando: nome, cargo, empresa, setor, localização, link do perfil
- **FR3:** O sistema deve permitir configurar critérios de busca (setor, localização, palavras-chave, faixa de seguidores) para filtrar prospects relevantes
- **FR4:** O sistema deve armazenar leads em arquivos JSON locais com estrutura padronizada (schema consistente entre fontes)
- **FR5:** O sistema deve detectar e tratar leads duplicados entre Instagram e LinkedIn (merge por nome/empresa)
- **FR6:** O sistema deve integrar com Gemini API para gerar mensagens de abordagem personalizadas baseadas nos dados do prospect
- **FR7:** O sistema deve permitir configurar templates/prompts base para geração de mensagens, adaptáveis por canal (Instagram DM vs LinkedIn InMail)
- **FR8:** O sistema deve exibir dashboard web com lista de leads, status (novo, mensagem gerada, contactado, respondeu), e métricas resumidas
- **FR9:** O sistema deve permitir visualizar, editar e aprovar mensagens geradas antes do envio
- **FR10:** O sistema deve permitir exportar leads e mensagens em formato JSON/CSV

### Non-Functional Requirements

- **NFR1:** O sistema deve operar com custo zero ou mínimo — Apify free tier, Gemini free tier, sem infraestrutura cloud
- **NFR2:** Os dados de leads devem permanecer 100% locais (JSON em disco) — sem dependência de serviços de banco de dados externo
- **NFR3:** O dashboard deve carregar a lista de leads em menos de 2 segundos para até 500 leads
- **NFR4:** O sistema deve funcionar em ambiente Windows 11 (máquina do operador)
- **NFR5:** As chaves de API (Apify, Gemini) devem ser armazenadas em `.env` e nunca expostas no frontend
- **NFR6:** O sistema deve ser operável por uma única pessoa sem conhecimento técnico avançado (CLI simples ou UI)
- **NFR7:** O sistema deve degradar gracefully quando APIs externas estiverem indisponíveis — Apify offline: exibir erro claro e manter leads existentes intactos; Gemini offline: permitir uso do dashboard e gestão de leads sem geração de mensagens

---

## User Interface Design Goals

### Overall UX Vision

Dashboard pessoal e operacional para um único operador — foco em eficiência e clareza. Interface minimalista que permita visualizar o funil de prospecção em um relance, revisar mensagens geradas por IA, e agir rapidamente sobre cada lead. Sem complexidade de multi-usuário ou permissões.

### Key Interaction Paradigms

- **Kanban-style pipeline** — Leads organizados por estágio (Novo → Mensagem Gerada → Contactado → Respondeu → Convertido)
- **Inline editing** — Editar mensagens geradas diretamente na lista, sem modais excessivos
- **Bulk actions** — Selecionar múltiplos leads para gerar mensagens em lote
- **Filter & search** — Filtrar por fonte (Instagram/LinkedIn), setor, status, data de coleta

### Primary User Flow

```
Operador abre dashboard → Verifica métricas do funil
  ↓
Configura critérios de busca (setor, localização, keywords)
  ↓
Executa scraping via CLI: npm run scrape
  ↓
Retorna ao dashboard → Vê novos leads na lista
  ↓
Seleciona leads → Gera mensagens em lote via Gemini
  ↓
Revisa mensagens no detalhe do lead → Edita se necessário
  ↓
Copia mensagem → Envia manualmente no Instagram/LinkedIn
  ↓
Marca lead como "Contactado" → Acompanha respostas
  ↓
Lead responde → Marca "Respondeu" → Inicia pipeline mktops-thiago (Intake)
```

### Core Screens and Views

1. **Dashboard Principal** — Visão geral com métricas (total leads, por status, por fonte, taxa de conversão) e gráficos simples
2. **Lista de Leads** — Tabela com todos os prospects, filtros, ordenação, e ações rápidas (gerar mensagem, marcar status)
3. **Detalhe do Lead** — Perfil completo do prospect com dados coletados, mensagens geradas, histórico de status
4. **Gerador de Mensagens** — Configuração de prompts/templates, preview da mensagem gerada, edição e aprovação
5. **Configuração de Busca** — Definir critérios de scraping (palavras-chave, localização, setor, limites)
6. **Settings** — Gerenciamento de API keys, preferências de templates, configurações gerais

### Accessibility

Nenhum requisito formal — aplicação de uso pessoal.

### Branding

Sem branding específico. Interface limpa e funcional com shadcn/ui e tema escuro para conforto visual.

### Target Device and Platforms

Web Responsive — primariamente desktop (Windows 11), responsivo para consultas rápidas no celular.

---

## Technical Assumptions

### Repository Structure: Monorepo

Projeto único em monorepo simples (sem turborepo/nx). Estrutura flat com separação clara entre scraping, API, e frontend no mesmo repositório.

### Service Architecture

Monolith com separação lógica em 3 módulos:

| Módulo | Responsabilidade | Runtime |
|--------|-----------------|---------|
| **Scraper** | Scripts Node.js que chamam Apify Actors, processam resultados e salvam JSON | Node.js CLI (execução manual ou agendada) |
| **API** | Next.js API Routes — serve dados dos JSONs, integra Gemini API para geração de mensagens | Next.js server |
| **Frontend** | Dashboard React — consome API Routes, exibe leads, mensagens, métricas | Next.js client |

**Tech Stack:**

| Categoria | Tecnologia | Justificativa |
|-----------|-----------|---------------|
| Framework | Next.js 16+ (App Router) | Preset ativo, fullstack em um único deploy |
| Linguagem | TypeScript | Type-safety, preset padrão |
| Styling | Tailwind CSS + shadcn/ui | Componentes prontos, tema escuro nativo |
| State | Zustand | Leve, sem boilerplate, preset padrão |
| Scraping | Apify REST API (`fetch` nativo) | Sem dependência de SDK, chamadas HTTP diretas |
| IA | Google Generative AI SDK (`@google/generative-ai`) | Gemini API, free tier generoso |
| Storage | JSON local (`fs/promises`) | Custo zero, sem dependência externa |
| Validação | Zod | Schema validation para leads JSON |

### Testing Requirements

- Unit tests com **Vitest** para lógica de negócio (deduplicação, parsing de leads, formatação de mensagens)
- Integration tests para API Routes (mock do Apify e Gemini)
- Sem E2E nesta fase
- Coverage target: 70% nos módulos core (scraper, deduplicação, geração de mensagens)

### Additional Technical Assumptions

- **Apify Actors:** Usar Actors existentes do Apify Store para Instagram e LinkedIn scraping (não criar custom Actors)
- **Gemini Model:** `gemini-2.0-flash` — balanço entre qualidade e custo no free tier
- **JSON Storage:** Um arquivo por execução de scraping (`leads-{source}-{date}.json`) + arquivo consolidado (`leads.json`) com merge/dedup
- **Sem autenticação:** Aplicação local, single-user — sem login/auth
- **Deploy:** Vercel para dashboard web — scraping executado via API Routes (server-side)
- **Environment:** Windows 11, Node.js 18+, chaves em `.env` (APIFY_TOKEN, GEMINI_API_KEY já configuradas)

---

## Epic List

| # | Epic | Goal |
|---|------|------|
| **Epic 1** | Foundation & Scraping Pipeline | Estabelecer projeto Next.js, integrar Apify, e entregar scraping funcional de Instagram e LinkedIn com armazenamento JSON local |
| **Epic 2** | AI Message Generation & Lead Management | Integrar Gemini API para geração de mensagens personalizadas, implementar deduplicação de leads e gestão de status |
| **Epic 3** | Dashboard & Visualization | Construir dashboard web com visualização de leads, pipeline kanban, métricas e ações sobre mensagens |

---

## Epic 1: Foundation & Scraping Pipeline

**Goal:** Estabelecer o projeto Next.js com infraestrutura base, integrar Apify Client SDK, e entregar scraping funcional de Instagram e LinkedIn com armazenamento em JSON local validado por schema — permitindo ao operador coletar leads automaticamente pela primeira vez.

### Story 1.1: Project Setup & Infrastructure

> As an operator,
> I want a Next.js project configured with TypeScript, Tailwind and defined folder structure,
> so that I have the technical foundation ready to build the prospecting system.

**Acceptance Criteria:**

1. Projeto Next.js 16+ inicializado com App Router, TypeScript strict, Tailwind CSS e shadcn/ui
2. Estrutura de pastas criada: `src/app/`, `src/lib/scraper/`, `src/lib/ai/`, `src/lib/leads/`, `src/types/`, `data/`
3. Arquivo `.env` carregado com variáveis `APIFY_TOKEN` e `GEMINI_API_KEY` (validação na inicialização)
4. Dependências instaladas: `apify-client`, `@google/generative-ai`, `zod`
5. Script `npm run dev` inicia o projeto sem erros
6. Linting (`eslint`) e TypeScript (`tsc --noEmit`) passam sem erros
7. Git inicializado com `.gitignore` incluindo `.env`, `node_modules/`, `data/*.json`

### Story 1.2: Lead Schema & JSON Storage

> As an operator,
> I want a standardized schema for leads and a local JSON storage module,
> so that all collected data follows a consistent structure and is reliably persisted.

**Acceptance Criteria:**

1. Schema Zod definido em `src/types/lead.ts` com campos: `id`, `name`, `source` (instagram|linkedin), `profileUrl`, `bio`, `company`, `role`, `sector`, `location`, `followers`, `email`, `status` (new|message_generated|contacted|replied|converted), `collectedAt`, `metadata`
2. Módulo `src/lib/leads/storage.ts` implementado com funções: `saveLeads()`, `loadLeads()`, `appendLeads()`
3. Leads salvos em `data/leads.json` com formato array de objetos validados pelo schema
4. Função `appendLeads()` faz merge incremental sem duplicar leads existentes (match por `profileUrl`)
5. Arquivo JSON criado automaticamente se não existir
6. Testes unitários cobrem: salvar, carregar, append, e rejeição de dados inválidos pelo schema

### Story 1.3: Instagram Scraping via Apify

> As an operator,
> I want to search for prospect profiles on Instagram via Apify with configurable criteria,
> so that I collect relevant leads automatically without manual searching.

**Acceptance Criteria:**

1. Módulo `src/lib/scraper/instagram.ts` implementado usando `apify-client`
2. Função `scrapeInstagram(config)` aceita parâmetros: `searchQuery`, `location`, `maxResults`, `minFollowers`, `maxFollowers`
3. Resultados do Apify Actor mapeados para o schema de Lead definido na Story 1.2
4. Leads coletados salvos automaticamente via `appendLeads()` com `source: 'instagram'`
5. Logs claros no console: início do scraping, quantidade encontrada, quantidade salva (novas vs duplicadas)
6. Tratamento de erros: API key inválida, Actor não encontrado, timeout, rate limit — com mensagens claras
7. Script executável via `npx tsx src/lib/scraper/instagram.ts` ou comando npm dedicado

### Story 1.4: LinkedIn Scraping via Apify

> As an operator,
> I want to search for prospect profiles on LinkedIn via Apify with configurable criteria,
> so that I expand my lead base with professional data complementary to Instagram.

**Acceptance Criteria:**

1. Módulo `src/lib/scraper/linkedin.ts` implementado usando `apify-client`
2. Função `scrapeLinkedIn(config)` aceita parâmetros: `searchQuery`, `location`, `sector`, `maxResults`
3. Resultados do Apify Actor mapeados para o schema de Lead com campos profissionais: `company`, `role`, `sector`
4. Leads coletados salvos automaticamente via `appendLeads()` com `source: 'linkedin'`
5. Logs claros no console: início do scraping, quantidade encontrada, quantidade salva (novas vs duplicadas)
6. Tratamento de erros consistente com Story 1.3 (mesmos padrões)
7. Script executável via `npx tsx src/lib/scraper/linkedin.ts` ou comando npm dedicado

### Story 1.5: Unified Scraping CLI

> As an operator,
> I want a single command to run scraping from both sources with simple configuration,
> so that I collect leads from Instagram and LinkedIn in one operation.

**Acceptance Criteria:**

1. Script `src/lib/scraper/run.ts` orquestra execução de Instagram e LinkedIn scrapers sequencialmente
2. Configuração de busca lida de arquivo `config/scraping-config.json` com presets por fonte
3. Comando `npm run scrape` executa o script completo
4. Comando `npm run scrape:instagram` e `npm run scrape:linkedin` executam fontes individuais
5. Relatório final no console: total coletados por fonte, novos vs duplicados, total acumulado em `leads.json`
6. Arquivo `data/leads.json` consolidado com leads de ambas as fontes após execução

---

## Epic 2: AI Message Generation & Lead Management

**Goal:** Integrar Gemini API para gerar mensagens de abordagem personalizadas por canal, implementar deduplicação inteligente entre fontes, e permitir gestão de status dos leads — transformando dados brutos em ações de prospecção prontas para uso.

### Story 2.1: Gemini API Integration & Base Prompt Engine

> As an operator,
> I want to integrate the Gemini API with a configurable prompt system,
> so that I have the AI infrastructure ready to generate personalized messages.

**Acceptance Criteria:**

1. Módulo `src/lib/ai/gemini.ts` implementado usando `@google/generative-ai` SDK
2. Função `generateMessage(lead, template, channel)` envia prompt ao Gemini e retorna mensagem gerada
3. Model configurado como `gemini-2.0-flash` com fallback documentado para `gemini-1.5-flash`
4. Templates de prompt armazenados em `config/message-templates.json` com campos interpoláveis (`{{name}}`, `{{company}}`, `{{sector}}`)
5. Dois templates padrão incluídos: um para Instagram DM (informal, curto, max 300 chars) e um para LinkedIn InMail (profissional, max 500 chars)
6. Tratamento de erros: API key inválida, quota excedida, modelo indisponível — com mensagens claras
7. Testes unitários com mock da API cobrindo: geração com sucesso, template inválido, erro de API

### Story 2.2: Personalized Message Generation per Lead

> As an operator,
> I want to generate personalized messages for each lead based on their profile data,
> so that each approach is relevant and increases the response rate.

**Acceptance Criteria:**

1. Função `generateMessagesForLeads(leads[], channel)` processa array de leads e retorna leads com campo `generatedMessage` preenchido
2. Prompt inclui dados contextuais do lead: nome, bio/cargo, empresa, setor — adaptando o tom ao canal
3. Mensagens geradas salvas no objeto do lead em `data/leads.json` com campos: `generatedMessage`, `messageChannel`, `messageGeneratedAt`
4. Status do lead atualizado automaticamente para `message_generated` após geração bem-sucedida
5. Processamento em lote com rate limiting (max 10 requests/minuto) para respeitar free tier do Gemini
6. Leads que já possuem mensagem gerada são ignorados (skip, não sobrescrevem) — flag `--force` para regenerar
7. Comando `npm run generate-messages` executa geração para todos os leads com status `new`

### Story 2.3: Lead Deduplication & Cross-Source Merge

> As an operator,
> I want duplicate leads between Instagram and LinkedIn to be automatically detected and merged,
> so that I don't approach the same prospect twice through different channels.

**Acceptance Criteria:**

1. Módulo `src/lib/leads/dedup.ts` implementado com função `deduplicateLeads(leads[])`
2. Matching por: nome normalizado (lowercase, sem acentos) + empresa (se disponível) — threshold de similaridade para nomes parciais
3. Leads duplicados mesclados em registro único com dados de ambas as fontes: `sources: ['instagram', 'linkedin']`, `profileUrls: { instagram: '...', linkedin: '...' }`
4. Dados complementares combinados: bio do Instagram + cargo/empresa do LinkedIn no mesmo registro
5. Relatório de dedup no console: total antes, duplicados encontrados, total após merge
6. Deduplicação executada automaticamente no `appendLeads()` (Story 1.2) e disponível via `npm run dedup`
7. Testes unitários cobrindo: match exato, match parcial, sem match, merge de campos complementares

### Story 2.4: Lead Status Management

> As an operator,
> I want to manage the status of each lead in the prospecting pipeline,
> so that I know exactly where each prospect is in the funnel.

**Acceptance Criteria:**

1. Módulo `src/lib/leads/status.ts` com funções: `updateLeadStatus(id, status)`, `getLeadsByStatus(status)`, `getStatusSummary()`
2. Status válidos definidos como enum: `new` → `message_generated` → `contacted` → `replied` → `converted` → `archived`
3. Transições de status validadas (não permite pular etapas ou voltar, exceto para `archived` que aceita de qualquer status)
4. Campo `statusHistory` no lead registra todas as transições com timestamp: `[{ from, to, at }]`
5. `getStatusSummary()` retorna contagem por status e taxa de conversão entre etapas
6. Persistência automática em `data/leads.json` após cada mudança de status
7. Testes unitários cobrindo: transição válida, transição inválida, histórico, e summary com múltiplos leads

---

## Epic 3: Dashboard & Visualization

**Goal:** Construir dashboard web com visualização completa do pipeline de prospecção — lista de leads com filtros, pipeline kanban, métricas de funil, e interface para revisar/editar mensagens geradas — dando ao operador controle visual sobre toda a operação.

### Story 3.1: API Routes & Data Layer

> As an operator,
> I want API Routes that serve lead data stored in JSON,
> so that the dashboard consumes data in a structured and performant way.

**Acceptance Criteria:**

1. API Route `GET /api/leads` retorna lista de leads com suporte a query params: `status`, `source`, `search` (busca em nome/empresa/setor)
2. API Route `GET /api/leads/[id]` retorna lead individual com todos os campos e histórico de status
3. API Route `PATCH /api/leads/[id]` permite atualizar `status` e `generatedMessage` de um lead
4. API Route `GET /api/leads/summary` retorna métricas agregadas: total por status, total por fonte, taxa de conversão entre etapas
5. API Route `POST /api/leads/generate-message` aceita `leadId` e `channel`, chama Gemini e retorna mensagem gerada
6. Todas as routes validam input com Zod e retornam erros padronizados (`{ error, message, status }`)
7. Testes de integração cobrindo cada route com cenários de sucesso e erro

### Story 3.2: Layout, Navigation & Theme

> As an operator,
> I want a base layout with navigation and dark theme,
> so that I have a comfortable interface for working during prospecting sessions.

**Acceptance Criteria:**

1. Layout principal em `src/app/layout.tsx` com sidebar de navegação: Dashboard, Leads, Configurações
2. Componentes shadcn/ui instalados e configurados: Button, Card, Table, Badge, Input, Select, Dialog, Tabs
3. Tema escuro como padrão usando shadcn/ui theme com Tailwind `darkMode: 'class'`
4. Header com título do projeto e indicador de contagem total de leads
5. Página inicial (`/`) redireciona para `/dashboard`
6. Layout responsivo: sidebar collapsa em mobile, conteúdo ocupa largura total
7. Fonte monospace para dados numéricos, sans-serif para texto geral

### Story 3.3: Dashboard Principal com Métricas

> As an operator,
> I want a dashboard page with funnel metrics and visual summary,
> so that I can see the prospecting state at a glance.

**Acceptance Criteria:**

1. Página `/dashboard` exibe cards de métricas: Total Leads, Novos, Mensagens Geradas, Contactados, Responderam, Convertidos
2. Cards mostram valor absoluto e percentual relativo ao total
3. Gráfico de funil simples (barras horizontais) mostrando conversão entre etapas do pipeline
4. Breakdown por fonte (Instagram vs LinkedIn) com ícones visuais diferenciadores
5. Seção "Últimos Leads" com os 5 leads mais recentes e seu status atual
6. Dados carregados via `GET /api/leads/summary` com estado de loading (skeleton) e erro
7. Atualização automática dos dados a cada 30 segundos (polling ou revalidação)

### Story 3.4: Lista de Leads com Filtros e Ações

> As an operator,
> I want a page with a table of all leads, filters and quick actions,
> so that I can find, filter and act on specific prospects efficiently.

**Acceptance Criteria:**

1. Página `/leads` exibe tabela com colunas: Nome, Fonte (ícone), Empresa/Bio, Setor, Status (badge colorido), Data de Coleta, Ações
2. Filtros funcionais: por status (dropdown), por fonte (Instagram/LinkedIn/Ambos), busca por texto (nome, empresa, setor)
3. Ordenação por colunas: nome, data de coleta, status
4. Ações por lead: "Gerar Mensagem" (chama API), "Ver Detalhes" (navega para detalhe), "Alterar Status" (dropdown inline)
5. Seleção múltipla com checkbox para ações em lote: gerar mensagens para selecionados, alterar status em lote
6. Paginação client-side com 25 leads por página
7. Estado vazio: mensagem amigável com CTA para executar primeiro scraping (`npm run scrape`)

### Story 3.5: Detalhe do Lead & Editor de Mensagens

> As an operator,
> I want a lead detail page with full visualization and message editor,
> so that I can review prospect data, edit generated messages and approve before sending.

**Acceptance Criteria:**

1. Página `/leads/[id]` exibe perfil completo: nome, fonte(s), bio, empresa, cargo, setor, localização, seguidores, link do perfil (clicável, abre nova aba)
2. Seção "Mensagem Gerada" exibe mensagem atual com opções: Editar (textarea inline), Regenerar (chama Gemini novamente), Copiar (clipboard)
3. Seletor de canal (Instagram DM / LinkedIn InMail) que regenera mensagem com template adequado ao canal
4. Timeline de status mostrando histórico de transições com timestamps
5. Botões de ação: "Marcar como Contactado", "Marcar como Respondeu", "Arquivar" — atualizando status via API
6. Botão "Copiar Mensagem" copia texto para clipboard com feedback visual (toast de confirmação)
7. Navegação entre leads: botões "Anterior" / "Próximo" para percorrer a lista sem voltar à tabela

### Story 3.6: Configurações & Export

> As an operator,
> I want a settings page to manage templates and export data,
> so that I can customize messages and extract data for external use.

**Acceptance Criteria:**

1. Página `/settings` com seções: Templates de Mensagem, Configuração de Scraping, Exportação
2. Seção Templates: visualizar e editar templates de prompt para Instagram DM e LinkedIn InMail com preview
3. Seção Scraping: visualizar configuração atual de `config/scraping-config.json` (readonly, instrução para editar via arquivo)
4. Seção Export: botões para exportar leads em JSON e CSV, com filtro por status (ex: exportar só "convertidos")
5. Export CSV gera arquivo com colunas: Nome, Fonte, Empresa, Cargo, Setor, Email, Status, Mensagem Gerada
6. Download automático do arquivo ao clicar no botão de export
7. Feedback visual de sucesso/erro em todas as ações (toasts)

---

## Checklist Results Report

### Executive Summary

- **PRD Completeness:** 93%
- **MVP Scope:** Just Right
- **Readiness for Architecture:** READY

### Category Statuses

| Category | Status | Notes |
|----------|--------|-------|
| 1. Problem Definition & Context | **PASS** ✅ | Problem quantificado (~5h/semana), target users claros via mktops-thiago |
| 2. MVP Scope Definition | **PASS** ✅ | Out of Scope e Future Enhancements adicionados |
| 3. User Experience Requirements | **PASS** ✅ | User flow principal documentado, 6 core screens |
| 4. Functional Requirements | **PASS** ✅ | 10 FRs claros e testáveis |
| 5. Non-Functional Requirements | **PASS** ✅ | 7 NFRs incluindo graceful degradation |
| 6. Epic & Story Structure | **PASS** ✅ | 3 epics, 15 stories com ACs detalhados |
| 7. Technical Guidance | **PASS** ✅ | Stack completo, preset nextjs-react ativo |
| 8. Cross-Functional Requirements | **PASS** ✅ | Integrações e fallbacks documentados |
| 9. Clarity & Communication | **PASS** ✅ | Linguagem clara, changelog atualizado |

### Final Decision

**READY FOR ARCHITECT** — PRD completo, escopo bem definido, sem blockers.

---

## Next Steps

### UX Expert Prompt

> @ux-design-expert — Review `docs/prd.md` and create the UI/UX architecture for ProspectAI. Focus on the 6 core screens defined in the UI Design Goals section. The operator is a single user working on Windows 11 desktop, prioritizing efficiency and dark theme comfort. Use shadcn/ui component library.

### Architect Prompt

> @architect — Review `docs/prd.md` and create the technical architecture document for ProspectAI. The project uses Next.js 16+ (App Router), TypeScript, Tailwind, shadcn/ui, Apify Client SDK, Google Generative AI SDK, Zod, and local JSON storage. Monorepo, monolith architecture, no auth, no cloud deploy. Follow the `nextjs-react` preset from `.aios-core/data/tech-presets/`.
