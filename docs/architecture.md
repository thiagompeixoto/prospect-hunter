# Prospect Hunter — Architecture Document

## Change Log

| Date | Version | Description | Author |
|------|---------|-------------|--------|
| 2026-03-17 | 1.0 | Initial architecture | Aria (Architect) |

---

## 1. Architecture Overview

### System Context

```
┌──────────────────────────────────────────────────────┐
│                    OPERADOR (Thiago)                  │
│              Browser (Desktop/Mobile)                 │
└──────────────┬───────────────────────┬────────────────┘
               │ HTTPS                 │ Copy/Paste
               ▼                       ▼
┌──────────────────────────┐  ┌─────────────────────┐
│   Prospect Hunter App    │  │  Instagram/LinkedIn  │
│   (Vercel — Next.js)     │  │  (envio manual)      │
└──────┬──────┬──────┬─────┘  └─────────────────────┘
       │      │      │
       ▼      ▼      ▼
   ┌──────┐ ┌──────┐ ┌──────────────┐
   │Apify │ │Gemini│ │ JSON Storage │
   │ REST │ │ API  │ │ (local file) │
   │ API  │ │      │ │              │
   └──────┘ └──────┘ └──────────────┘
```

### Architecture Decision: JSON Storage + Vercel

**Problema:** Vercel tem filesystem **read-only** em produção. JSON local via `fs/promises` funciona em `npm run dev` mas não em deploy Vercel.

**Solução escolhida: Dual-mode storage**

| Modo | Ambiente | Storage | Como funciona |
|------|----------|---------|---------------|
| **Local** | `npm run dev` | `data/leads.json` via `fs/promises` | Leitura/escrita direta no disco |
| **Vercel** | Produção | `Vercel Blob Storage` | API de objetos, free tier 256MB, JSON como blob |

**Por que Vercel Blob e não banco de dados:**
- Mantém a filosofia JSON do projeto (sem SQL, sem schema migration)
- Free tier generoso (256MB = ~500K leads)
- API simples: `put()`, `get()`, `list()`, `del()` — idêntica à operação com arquivos
- Sem cold start como Serverless Functions com DB connections
- Zero configuração extra — vem com Vercel

**Interface de abstração:** Um módulo `storage.ts` com interface única. O consumidor não sabe se está lendo de disco ou blob.

---

## 2. Tech Stack (Obrigatória)

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| **Framework** | Next.js (App Router) | 16+ | Fullstack, SSR/SSG, API Routes, deploy nativo Vercel |
| **Linguagem** | TypeScript | 5.x | Type-safety em toda a stack |
| **Styling** | Tailwind CSS + shadcn/ui | 4.x + latest | Componentes prontos, tema escuro, responsivo |
| **State** | Zustand | 5.x | Estado global leve para filtros, seleções |
| **Scraping** | Apify REST API | v2 | `fetch()` nativo, sem SDK, chamadas HTTP diretas |
| **IA** | Gemini API (REST) | v1 | `@google/generative-ai` SDK ou `fetch` direto |
| **Validação** | Zod | 3.x | Schema validation para leads e API inputs |
| **Storage (local)** | `fs/promises` | Node.js built-in | Dev mode, zero dependências |
| **Storage (prod)** | Vercel Blob | latest | JSON como blob, free tier 256MB |
| **Deploy** | Vercel | — | Zero-config para Next.js, preview deploys |
| **Testing** | Vitest | 3.x | Fast, ESM nativo, TypeScript built-in |

### Dependências (`package.json`)

```json
{
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@google/generative-ai": "^0.24.0",
    "@vercel/blob": "^0.27.0",
    "zod": "^3.24.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "tailwindcss": "^4.0.0",
    "@tailwindcss/postcss": "^4.0.0",
    "vitest": "^3.0.0",
    "eslint": "^9.0.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0"
  }
}
```

**Nota:** Sem `apify-client`. A integração com Apify é via REST API usando `fetch` nativo do Node.js.

---

## 3. Project Structure

```
prospect-hunter/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── layout.tsx                # Root layout (sidebar, theme, fonts)
│   │   ├── page.tsx                  # Redirect → /dashboard
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Métricas e funil
│   │   ├── leads/
│   │   │   ├── page.tsx              # Lista de leads com filtros
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Detalhe do lead + editor de mensagens
│   │   ├── settings/
│   │   │   └── page.tsx              # Templates, config, export
│   │   └── api/
│   │       ├── leads/
│   │       │   ├── route.ts          # GET (list), POST (scrape trigger)
│   │       │   ├── [id]/
│   │       │   │   └── route.ts      # GET (detail), PATCH (update)
│   │       │   ├── summary/
│   │       │   │   └── route.ts      # GET (metrics)
│   │       │   ├── generate-message/
│   │       │   │   └── route.ts      # POST (Gemini call)
│   │       │   └── export/
│   │       │       └── route.ts      # GET (CSV/JSON download)
│   │       └── scrape/
│   │           └── route.ts          # POST (trigger scraping)
│   ├── lib/
│   │   ├── scraper/
│   │   │   ├── apify-client.ts       # Apify REST API wrapper (fetch)
│   │   │   ├── instagram.ts          # Instagram scraping logic
│   │   │   ├── linkedin.ts           # LinkedIn scraping logic
│   │   │   └── mapper.ts             # Map Apify results → Lead schema
│   │   ├── ai/
│   │   │   ├── gemini.ts             # Gemini API client
│   │   │   └── templates.ts          # Prompt template engine
│   │   ├── leads/
│   │   │   ├── storage.ts            # Storage abstraction (local/blob)
│   │   │   ├── dedup.ts              # Deduplication logic
│   │   │   └── status.ts             # Status management & transitions
│   │   └── storage/
│   │       ├── interface.ts          # IStorage interface
│   │       ├── local-storage.ts      # fs/promises implementation
│   │       └── blob-storage.ts       # Vercel Blob implementation
│   ├── types/
│   │   ├── lead.ts                   # Lead schema (Zod + TypeScript)
│   │   └── api.ts                    # API request/response types
│   ├── hooks/
│   │   ├── use-leads.ts              # SWR/fetch hook for leads
│   │   └── use-summary.ts            # SWR/fetch hook for metrics
│   └── components/
│       ├── ui/                       # shadcn/ui components
│       ├── leads-table.tsx           # Lead list table
│       ├── lead-detail.tsx           # Lead detail view
│       ├── message-editor.tsx        # Message edit/regenerate/copy
│       ├── metrics-cards.tsx         # Dashboard metric cards
│       ├── funnel-chart.tsx          # Simple funnel visualization
│       ├── status-badge.tsx          # Status color badges
│       └── sidebar.tsx               # Navigation sidebar
├── config/
│   ├── scraping-config.json          # Scraping presets per source
│   └── message-templates.json        # Prompt templates (IG DM / LI InMail)
├── data/                             # Local JSON storage (dev only, gitignored)
│   └── leads.json
├── tests/
│   ├── lib/
│   │   ├── scraper/
│   │   │   ├── apify-client.test.ts
│   │   │   ├── instagram.test.ts
│   │   │   └── mapper.test.ts
│   │   ├── ai/
│   │   │   └── gemini.test.ts
│   │   └── leads/
│   │       ├── storage.test.ts
│   │       ├── dedup.test.ts
│   │       └── status.test.ts
│   └── api/
│       └── leads.test.ts
├── .env.local                        # API keys (gitignored)
├── .gitignore
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## 4. Data Architecture

### Lead Schema

```typescript
// src/types/lead.ts
import { z } from 'zod';

export const LeadStatusEnum = z.enum([
  'new',
  'message_generated',
  'contacted',
  'replied',
  'converted',
  'archived'
]);

export const LeadSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  source: z.enum(['instagram', 'linkedin']),
  sources: z.array(z.enum(['instagram', 'linkedin'])).optional(),
  profileUrl: z.string().url(),
  profileUrls: z.record(z.string().url()).optional(),
  bio: z.string().optional(),
  company: z.string().optional(),
  role: z.string().optional(),
  sector: z.string().optional(),
  location: z.string().optional(),
  followers: z.number().optional(),
  email: z.string().email().optional(),
  status: LeadStatusEnum.default('new'),
  statusHistory: z.array(z.object({
    from: LeadStatusEnum,
    to: LeadStatusEnum,
    at: z.string().datetime()
  })).default([]),
  generatedMessage: z.string().optional(),
  messageChannel: z.enum(['instagram_dm', 'linkedin_inmail']).optional(),
  messageGeneratedAt: z.string().datetime().optional(),
  collectedAt: z.string().datetime(),
  metadata: z.record(z.unknown()).optional()
});

export type Lead = z.infer<typeof LeadSchema>;
export type LeadStatus = z.infer<typeof LeadStatusEnum>;
```

### JSON Storage Format

```json
{
  "version": "1.0",
  "updatedAt": "2026-03-17T14:30:00.000Z",
  "leads": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Maria Silva",
      "source": "instagram",
      "profileUrl": "https://instagram.com/mariasilva",
      "bio": "CEO @AgenciaMK | Marketing Digital",
      "sector": "marketing",
      "location": "São Paulo, SP",
      "followers": 12500,
      "status": "new",
      "statusHistory": [],
      "collectedAt": "2026-03-17T14:30:00.000Z"
    }
  ]
}
```

### Status State Machine

```
         ┌────────────────────────────────────────┐
         │              archived                   │
         └────────────────────────────────────────┘
           ▲       ▲        ▲        ▲        ▲
           │       │        │        │        │
  new → message_generated → contacted → replied → converted
```

Qualquer status pode transicionar para `archived`. Transições para frente apenas (sem retrocesso).

---

## 5. Integration Architecture

### 5.1 Apify REST API

**Endpoint base:** `https://api.apify.com/v2`

**Autenticação:** `Authorization: Bearer ${APIFY_TOKEN}`

**Fluxo de execução:**

```
1. POST /acts/{actorId}/runs          → Inicia o Actor
2. GET  /actor-runs/{runId}           → Poll status (RUNNING → SUCCEEDED)
3. GET  /datasets/{datasetId}/items   → Busca resultados
```

**Wrapper (`src/lib/scraper/apify-client.ts`):**

```typescript
const APIFY_BASE = 'https://api.apify.com/v2';

export async function runActor(actorId: string, input: Record<string, unknown>) {
  const res = await fetch(`${APIFY_BASE}/acts/${actorId}/runs`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.APIFY_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(input)
  });

  if (!res.ok) throw new ApifyError(res.status, await res.text());
  return res.json() as Promise<ApifyRunResponse>;
}

export async function waitForRun(runId: string, timeoutMs = 120_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await fetch(`${APIFY_BASE}/actor-runs/${runId}`, {
      headers: { 'Authorization': `Bearer ${process.env.APIFY_TOKEN}` }
    });
    const data = await res.json();
    if (data.data.status === 'SUCCEEDED') return data.data;
    if (data.data.status === 'FAILED') throw new ApifyError(500, 'Actor run failed');
    await new Promise(r => setTimeout(r, 3000)); // Poll every 3s
  }
  throw new ApifyError(408, 'Actor run timed out');
}

export async function getDatasetItems(datasetId: string) {
  const res = await fetch(`${APIFY_BASE}/datasets/${datasetId}/items`, {
    headers: { 'Authorization': `Bearer ${process.env.APIFY_TOKEN}` }
  });
  return res.json();
}
```

**Actors recomendados:**

| Plataforma | Actor | Actor ID | Dados retornados |
|-----------|-------|----------|------------------|
| Instagram | Instagram Profile Scraper | `apify/instagram-profile-scraper` | nome, bio, seguidores, email, website |
| LinkedIn | LinkedIn Profile Scraper | `anchor/linkedin-profile-scraper` | nome, cargo, empresa, localização, setor |

**Nota:** Verificar Actors disponíveis no Apify Store no momento da implementação. IDs podem variar.

### 5.2 Gemini API

**SDK:** `@google/generative-ai`

**Model:** `gemini-2.0-flash` (free tier: 15 RPM, 1M tokens/dia)

**Wrapper (`src/lib/ai/gemini.ts`):**

```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

export async function generateMessage(
  lead: Lead,
  template: string,
  channel: 'instagram_dm' | 'linkedin_inmail'
): Promise<string> {
  const prompt = interpolateTemplate(template, {
    name: lead.name,
    company: lead.company ?? 'sua empresa',
    sector: lead.sector ?? 'seu setor',
    bio: lead.bio ?? '',
    channel
  });

  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

**Rate limiting:** Máximo 10 req/min (abaixo do limite de 15 RPM do free tier). Implementado via queue com delay de 6 segundos entre requests.

### 5.3 Vercel Blob Storage

**Usado apenas em produção** (variável `BLOB_READ_WRITE_TOKEN` presente).

```typescript
// src/lib/storage/blob-storage.ts
import { put, list, del } from '@vercel/blob';

export class BlobStorage implements IStorage {
  async loadLeads(): Promise<LeadsFile> {
    const { blobs } = await list({ prefix: 'leads' });
    if (blobs.length === 0) return { version: '1.0', updatedAt: new Date().toISOString(), leads: [] };

    const res = await fetch(blobs[0].url);
    return res.json();
  }

  async saveLeads(data: LeadsFile): Promise<void> {
    await put('leads/leads.json', JSON.stringify(data), {
      access: 'public',
      addRandomSuffix: false
    });
  }
}
```

---

## 6. API Routes Design

### Route Map

| Method | Path | Handler | Description |
|--------|------|---------|-------------|
| `GET` | `/api/leads` | `leads/route.ts` | Lista leads (filtros: `?status=`, `?source=`, `?search=`) |
| `GET` | `/api/leads/summary` | `leads/summary/route.ts` | Métricas agregadas do funil |
| `GET` | `/api/leads/[id]` | `leads/[id]/route.ts` | Detalhe de um lead |
| `PATCH` | `/api/leads/[id]` | `leads/[id]/route.ts` | Atualiza status ou mensagem |
| `POST` | `/api/leads/generate-message` | `leads/generate-message/route.ts` | Gera mensagem via Gemini |
| `GET` | `/api/leads/export` | `leads/export/route.ts` | Export JSON/CSV (`?format=csv`) |
| `POST` | `/api/scrape` | `scrape/route.ts` | Trigger scraping (Instagram/LinkedIn) |

### Response Pattern

```typescript
// Success
{ data: T, meta?: { total: number, page: number } }

// Error
{ error: string, message: string, status: number }
```

### Scraping via API Route (Vercel Adaptation)

O PRD original previa scraping via CLI (`npm run scrape`). Com Vercel, scraping é disparado via **API Route** a partir do dashboard:

```
Dashboard → Click "Buscar Leads" → POST /api/scrape → Apify REST API → Poll → Save JSON
```

**Timeout:** Vercel Hobby tem timeout de 60s para API Routes. Apify Actors podem levar mais que isso.

**Solução: Fire-and-forget com polling**

```
1. POST /api/scrape       → Inicia Actor no Apify, retorna { runId }
2. GET  /api/scrape/[runId] → Dashboard faz polling do status
3. Quando SUCCEEDED        → Busca resultados, salva no storage, retorna leads
```

Isso evita o timeout de 60s do Vercel — o browser faz polling a cada 5s.

---

## 7. Frontend Architecture

### State Management

```
Zustand Store
├── useLeadsStore
│   ├── leads: Lead[]
│   ├── filters: { status, source, search }
│   ├── selectedIds: string[]
│   ├── fetchLeads()
│   └── updateLeadStatus()
└── useSummaryStore
    ├── summary: Summary
    └── fetchSummary()
```

### Data Fetching Pattern

**SWR-like pattern com `fetch` + `useEffect`:**

- Dashboard: `GET /api/leads/summary` com revalidação a cada 30s
- Lista de leads: `GET /api/leads` com parâmetros de filtro
- Detalhe do lead: `GET /api/leads/[id]`
- Mutações via `PATCH`/`POST` com revalidação otimista

### Component Tree

```
layout.tsx
├── Sidebar (nav: Dashboard, Leads, Settings)
└── {page}
    ├── /dashboard
    │   ├── MetricsCards (6 cards: total, new, generated, contacted, replied, converted)
    │   ├── FunnelChart (horizontal bars)
    │   ├── SourceBreakdown (Instagram vs LinkedIn)
    │   └── RecentLeads (últimos 5)
    ├── /leads
    │   ├── FilterBar (status, source, search)
    │   ├── BulkActions (generate messages, change status)
    │   └── LeadsTable (sortable, paginated, checkboxes)
    ├── /leads/[id]
    │   ├── LeadProfile (dados completos)
    │   ├── MessageEditor (edit, regenerate, copy)
    │   ├── StatusTimeline (histórico)
    │   └── StatusActions (marcar contactado, respondeu, arquivar)
    └── /settings
        ├── TemplateEditor (IG DM / LI InMail)
        ├── ScrapingConfig (readonly view)
        └── ExportSection (JSON/CSV download)
```

---

## 8. Security Architecture

| Concern | Approach |
|---------|----------|
| **API Keys** | `.env.local` (local) / Vercel Environment Variables (prod). Nunca expostas no client — apenas server-side em API Routes |
| **Input Validation** | Zod em todas as API Routes — request body e query params validados antes de processamento |
| **API Rate Limiting** | Gemini: max 10 req/min implementado no server. Apify: respeitado via polling |
| **CORS** | Não aplicável — API Routes são same-origin (Next.js) |
| **Data Exposure** | Leads contêm dados públicos (perfis de rede social). Sem PII sensível. JSON não contém senhas ou tokens |
| **Error Messages** | Erros internos logados server-side. Client recebe mensagens genéricas sem stack traces |

---

## 9. Deploy Architecture (Vercel)

### Environments

| Environment | URL | Storage | Purpose |
|-------------|-----|---------|---------|
| **Local** | `http://localhost:3000` | `data/leads.json` (fs) | Desenvolvimento |
| **Preview** | `*.vercel.app` | Vercel Blob | Pull request previews |
| **Production** | `prospect-hunter.vercel.app` | Vercel Blob | Produção |

### Environment Variables (Vercel Dashboard)

```
APIFY_TOKEN=apify_api_...
GEMINI_API_KEY=AIzaSy...
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...   # Auto-generated by Vercel Blob
```

### Deploy Flow

```
git push → Vercel auto-deploy → Build Next.js → Edge Network
```

### Storage Detection

```typescript
// src/lib/storage/index.ts
import { LocalStorage } from './local-storage';
import { BlobStorage } from './blob-storage';

export function createStorage(): IStorage {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    return new BlobStorage();
  }
  return new LocalStorage();
}
```

---

## 10. Error Handling & Resilience

### Graceful Degradation (NFR7)

| Serviço Down | Comportamento | UX |
|-------------|---------------|-----|
| **Apify offline** | Scraping falha com erro claro. Dashboard e leads existentes funcionam normalmente | Toast: "Apify indisponível. Tente novamente em alguns minutos." |
| **Gemini offline** | Geração de mensagens desabilitada. Dashboard, lista, filtros, status — tudo funciona | Botão "Gerar Mensagem" desabilitado com tooltip explicativo |
| **Vercel Blob offline** | Fallback para leitura de cache em memória (última leitura) | Banner: "Modo offline — dados podem estar desatualizados" |

### Error Classes

```typescript
export class ApifyError extends Error {
  constructor(public statusCode: number, message: string) {
    super(`Apify API Error (${statusCode}): ${message}`);
  }
}

export class GeminiError extends Error {
  constructor(public code: string, message: string) {
    super(`Gemini API Error (${code}): ${message}`);
  }
}

export class StorageError extends Error {
  constructor(message: string) {
    super(`Storage Error: ${message}`);
  }
}
```

---

## 11. Testing Strategy

| Layer | Tool | Coverage Target | What to Test |
|-------|------|-----------------|--------------|
| **Unit** | Vitest | 70% | `lib/scraper/mapper.ts`, `lib/leads/dedup.ts`, `lib/leads/status.ts`, `lib/ai/templates.ts` |
| **Integration** | Vitest + MSW | 60% | API Routes com mock de Apify/Gemini |
| **E2E** | — | Não nesta fase | — |

### Mocking Strategy

- **Apify:** Mock de `fetch` responses com payloads reais capturados durante desenvolvimento
- **Gemini:** Mock do SDK `generateContent()` retornando mensagens pré-definidas
- **Storage:** Mock de `IStorage` interface para testes isolados

---

## 12. Performance Considerations

| Metric | Target | Approach |
|--------|--------|----------|
| Dashboard load | < 2s | SSR para primeira carga, client-side polling para updates |
| Lead list (500 leads) | < 1s | Paginação client-side, 25/página |
| Message generation | < 5s/lead | Gemini Flash, prompt otimizado |
| Scraping | 1-3 min | Async, polling do status via API |
| JSON read/write | < 100ms | Arquivo único, parse completo (suficiente para 500 leads) |

---

## 13. Architecture Decision Records (ADRs)

### ADR-1: Apify REST API vs SDK

**Decision:** REST API via `fetch` nativo
**Context:** Stack obrigatória define Apify REST API
**Consequences:** Mais controle sobre requests, sem dependência extra, mas requer implementação manual de polling e error handling

### ADR-2: Dual-mode Storage (Local + Vercel Blob)

**Decision:** Interface `IStorage` com duas implementações
**Context:** JSON local não funciona em Vercel (read-only filesystem)
**Consequences:** Abstração adicional, mas permite `npm run dev` local E deploy Vercel sem mudanças no código consumidor

### ADR-3: Scraping via API Route (não CLI)

**Decision:** Scraping disparado via `POST /api/scrape` com polling
**Context:** Deploy em Vercel não tem CLI. Tudo via browser
**Consequences:** UX melhor (scraping pelo dashboard), mas precisa de pattern fire-and-forget + polling para contornar timeout de 60s do Vercel

### ADR-4: Gemini SDK vs REST API

**Decision:** `@google/generative-ai` SDK
**Context:** SDK oficial do Google, bem mantido, TypeScript nativo
**Consequences:** Dependência extra, mas simplifica autenticação, streaming, e error handling vs fetch manual

---

## 14. Diagrama de Fluxo de Dados

```
┌─────────────────────────────────────────────────────────────┐
│                        DASHBOARD                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Métricas │  │  Leads   │  │ Detalhe  │  │ Settings │   │
│  │  Cards   │  │  Table   │  │  Lead    │  │  Export  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
│       │              │              │              │         │
└───────┼──────────────┼──────────────┼──────────────┼─────────┘
        │              │              │              │
        ▼              ▼              ▼              ▼
┌─────────────────── API ROUTES ──────────────────────────────┐
│  /api/leads/summary  /api/leads    /api/leads/[id]          │
│  /api/scrape         /api/leads/generate-message             │
│  /api/leads/export                                           │
└────────┬─────────────┬──────────────┬───────────────────────┘
         │             │              │
    ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
    │  Apify  │   │ Storage │   │ Gemini  │
    │  REST   │   │ (JSON)  │   │  API    │
    │  API    │   │         │   │         │
    └─────────┘   └─────────┘   └─────────┘
```

---

## 15. Next Steps

1. **@dev** — Implementar Story 1.1 (Project Setup) seguindo esta arquitetura
2. **@ux-design-expert** — Definir wireframes para as 6 telas usando shadcn/ui
3. **Vercel** — Criar projeto no Vercel e configurar environment variables
