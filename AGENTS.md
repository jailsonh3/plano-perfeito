# AGENTS.md — Telecom Calc

## Stack

- **React 19** + **TypeScript** — UI
- **TanStack React Router v1** — File-based routing (`createFileRoute`)
- **TanStack React Start** — SSR via Nitro
- **TanStack React Query** — Data fetching
- **Vite 7** + `@lovable.dev/vite-tanstack-config` — Build/Dev
- **Nitro** — SSR engine (preset: `node-server`)
- **Tailwind CSS 4** + `tw-animate-css` — Styling
- **Radix UI** — Headless UI primitives (shadcn/ui style)
- **Lucide React** — Icons
- **date-fns** — Date handling
- **sonner** — Toast notifications
- **Vitest** — Testing
- **ESLint + Prettier** — Code quality

## Business Rules (`src/lib/calc.ts`)

### Constants
- `MONTHLY_DAYS = 30` — Commercial month (all calculations use 30 days)
- `ISENCAO_DIAS = 5` — Exemption threshold (<5 days = no charge)

### `calcularProporcional(input)`
**Invariant:** `diasAntigo + diasNovo === diasCiclo` (always 30)

Steps:
1. `diasCiclo = MONTHLY_DAYS` (30)
2. `diasNovo = clamp(differenceInCalendarDays(proximoSvenc, dataMudanca), 0, 30)`
3. `diasAntigo = 30 - diasNovo` (guarantees invariant)
4. `diariaAntiga = valorAtual / 30`, `diariaNova = valorNovo / 30`
5. Isenção: if `diasNovo < ISENCAO_DIAS`, `valorNovoCobrar = 0`
6. **Pós-pago:** `total = diasAntigo*diariaAntiga + diasNovo*diariaNova + adicional`
7. **Pré-pago:** `total = max(0, diasNovo*(diariaNova - diariaAntiga)) + adicional` (complement only)
8. Adicional days (vencimento change): `differenceInCalendarDays(novo, atual)`
9. Boleto em aberto: `valorAtual` added to total
10. Discount: applied as percentage over subtotal

### `calcularMultaAvancada(input)`
Steps:
1. `tempoContratoMeses = floor(diffDiasComerciais(instalacao, hoje) / 30)`
2. Suspension months either manual or calculated via `differenceInCalendarMonths`
3. `mesesDecorridosLiquidos = tempoContratoMeses - mesesPausados`
4. `mesesRestantes = fidelidade - mesesDecorridosLiquidos`
5. `multa = mensalidade * mesesRestantes * 0.3`
6. `total = multa + valorEmAberto`

### `diffDiasComerciais(inicio, fim)`
Counts days between dates, skipping every day 31 (commercial calendar).

## Route Structure

| Route | File | Description |
|-------|------|-------------|
| `__root.tsx` | Root layout | Outlet, Toaster, 404 |
| `/` | `index.tsx` | Proporcional calculator |
| `/clientes` | `clientes.tsx` | Client search (password-protected) |
| `/multa` | `multa.tsx` | Fine/fidelity calculator |
| `/vencimento` | `vencimento.tsx` | Due date change calculator |
| `/sobre` | `sobre.tsx` | Formulas reference |

## Project Structure

```
src/
  lib/calc.ts           → Core business logic
  lib/calc.test.ts      → Tests
  lib/utils.ts          → cn(), cva
  router.tsx            → createRouter()
  routeTree.gen.ts      → Auto-generated (TanStack)
  routes/               → File-based routes
  components/
    ui/                 → shadcn/ui (Radix primitives)
    Header.tsx
    CurrencyInput.tsx
    DateField.tsx
    clientes/           → Client search feature
  data/
    clientes.ts         → Contrato type
    clientes-db.ts      → buscaClientes() API
  styles.css            → Global CSS + design tokens
```

## Code Patterns

### Components
- Use `@/` path alias for imports (e.g., `@/components/ui/button`)
- React functional components with explicit types
- `import * as React from "react"` when using hooks
- UI components from Radix + className merge with `cn()`

### Styling
- Tailwind CSS v4 (new `@import "tailwindcss"` syntax, no `@tailwind` directives)
- Design tokens as CSS custom properties in `:root` (dark theme only)
- Gradients: `var(--gradient-primary)`, `var(--gradient-bg)`
- Shadows: `var(--shadow-glow)`, `var(--shadow-card)`
- Color semantics: `postpaid` (green-cyan), `prepaid` (purple), `warning`, `success`

### Patterns
- State with `useState` + `useMemo` for derived computations
- Clipboard copy with `navigator.clipboard.writeText` + toast
- `useDeferredValue` for search debounce
- `crypto.randomUUID()` for unique IDs
- Switch-based toggles for booleans (boleto, discount, vencimento change)

### Icon usage
- `lucide-react` for all icons (import by name)

## Deployment

### Coolify — Two methods:

**Docker (Recommended):**
- Build via `Dockerfile` (multi-stage)
- Run via `scripts/start.sh` (Node.js Nitro server)
- Env: `NODE_ENV=production`, `TZ=America/Sao_Paulo`, `PORT=80`
- Port: `80`
- docker-compose.yml included for local testing

**Nixpacks (Simpler):**
- Auto-detected from `nixpacks.toml`
- Same env vars as Docker method

### GitHub Actions (`.github/workflows/ci.yml`)
- CI: lint + test + build on push/PR
- Docker build validation
- Coolify deploy trigger via webhook (set `COOLIFY_WEBHOOK_URL` in GitHub secrets)

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run start` | Run production server |
| `npm run lint` | ESLint check |
| `npm run format` | Prettier format |
| `npx vitest run` | Run tests |
| `npx vitest run src/lib/calc.test.ts` | Run specific test |

## Source Origin

This project was originally generated by Lovable.dev and uses `@lovable.dev/vite-tanstack-config` (includes TanStack Start + React + Tailwind + Cloudflare plugin — but Cloudflare was replaced with node-server Nitro preset).
