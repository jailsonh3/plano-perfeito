
# Sistema de Gestão de Planos e Proporcionais — Telecom

Aplicação dashboard escura (estilo SaaS moderno) para consultores calcularem rapidamente proporcionais, multas e mudanças de vencimento, com botão para copiar o resumo pronto para enviar ao cliente.

## Estrutura de páginas (rotas TanStack)

- `/` — **Dashboard / Calculadora de Proporcionais** (página principal)
- `/multa` — **Calculadora de Multa de Fidelidade**
- `/sobre` — Página rápida com as fórmulas usadas (referência para o atendente)

Header fixo com logo, navegação entre as 3 telas e indicador de modo (Pré-pago / Pós-pago).

## 1. Tela principal — Calculadora de Proporcionais

**Toggle de tipo de cliente** (destaque no topo, com cor diferente para cada modo):
- 🟢 **Pós-pago (Cliente Novo)** — faturamento após uso
- 🟣 **Pré-pago (Cliente Antigo)** — pagamento antecipado

**Formulário de entrada:**
- Valor do Plano Atual (R$, com máscara de moeda)
- Valor do Novo Plano (R$, com máscara de moeda)
- Data da Mudança (date picker)
- Data do Próximo Vencimento (date picker)
- Toggle opcional: **"Também alterar vencimento"** → revela campo "Nova data de vencimento"

**Lógica de cálculo (mês comercial = 30 dias):**
- Diária plano antigo = `valorAntigo / 30`
- Diária plano novo = `valorNovo / 30`
- Dias usados no plano antigo = da data de mudança até o próximo vencimento (parte já consumida do ciclo)
- Dias usados no plano novo = do dia da mudança até o próximo vencimento
- **Regra de isenção:** se dias no novo plano < 5 → valor proporcional do novo = R$ 0,00; ≥ 5 dias → cobra integral por dia
- **Pós-pago:** total da próxima fatura = (dias antigo × diária antiga) + (dias novo × diária nova)
- **Pré-pago — "Valor de Complemento":** mostra apenas a diferença a pagar agora = (dias restantes × diária nova) − (dias restantes × diária antiga já paga), com mesma regra de isenção <5 dias
- Quando o toggle de mudança de vencimento estiver ativo: recalcula dias considerando o novo ciclo e mostra os dias adicionais cobrados

**Cards de resultado (destacados):**
- Card grande: **"Valor a Cobrar"** (Pós-pago) ou **"Valor de Complemento"** (Pré-pago)
- Cards menores com a quebra: dias do plano antigo + valor, dias do plano novo + valor, isenção aplicada (sim/não)
- Aviso visual quando isenção <5 dias for aplicada

## 2. Tela de Multa de Fidelidade

**Formulário:**
- Valor da Mensalidade do Plano (R$)
- Data de Instalação/Renovação (date picker) — calcula automaticamente meses restantes assumindo fidelidade de 12 meses (com opção de ajustar para 24)
- OU campo manual "Meses Restantes de Fidelidade"

**Cálculo:** `Multa = mensalidade × meses restantes × 0,30`

**Card amarelo de alerta** (sempre visível na tela):
> ⚠️ Verificar se o cliente possui atualizações de plano recentes que renovaram a fidelidade automaticamente.

**Card de resultado:** Valor da Multa em destaque + breakdown da fórmula.

## 3. Botão "Copiar resumo"

Em ambas as calculadoras, gera um texto pronto para WhatsApp/chat, ex.:
```
📋 Resumo da mudança de plano
Plano atual: R$ 99,90
Novo plano: R$ 129,90
Data da mudança: 20/04/2026
Próximo vencimento: 10/05/2026

✅ Dias plano antigo (20 dias): R$ 66,60
✅ Dias plano novo (20 dias): R$ 86,60
💰 Valor a cobrar na próxima fatura: R$ 153,20
```
Toast de confirmação ao copiar.

## 4. UI / Design

- **Tema:** dark mode SaaS moderno — fundo `#0F172A`, cards `#1E293B`, acentos em ciano/violeta
- Tipografia limpa (Inter), cards com bordas suaves e sombras sutis
- **Diferenciação visual Pré/Pós:** borda colorida nos cards e badge no topo (verde p/ pós, roxo p/ pré)
- Layout responsivo: em mobile (411px) os cards empilham, formulário em coluna única
- Inputs com máscara de moeda em tempo real (R$ 1.234,56) e date pickers shadcn
- Validação client-side com mensagens claras (zod)

## 5. Stack técnica

- TanStack Start + React + Tailwind v4 + shadcn/ui
- `react-hook-form` + `zod` para validação
- `date-fns` para cálculo de diferença de dias
- Sem backend / sem login — tudo client-side conforme solicitado

