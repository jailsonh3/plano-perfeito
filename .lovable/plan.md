# Padronizar cálculo proporcional para mês comercial (30 dias)

## Problema

Hoje as telas de proporcional usam `differenceInCalendarDays` (date-fns), que conta os dias reais do calendário. Em meses com 31 dias o denominador/quantidade de dias fica inflado e o valor proporcional sai maior do que o contrato prevê (mês comercial de 30 dias).

## Regra nova

- Todos os meses valem 30 dias para fins de cálculo.
- O dia 31 **não conta** como dia adicional de uso/cobrança: ao percorrer um intervalo de datas, qualquer ocorrência de dia 31 é ignorada.
- A diária continua sendo `mensalidade / 30`.
- A regra de isenção (<5 dias) e demais fórmulas permanecem iguais — muda apenas a contagem de dias.

### Exemplos esperados

- 15/01 → 30/01 = 15 dias (igual hoje).
- 15/01 → 31/01 = **15 dias** (hoje conta 16).
- 15/01 → 01/02 = **16 dias** (dia 31/01 ignorado; hoje conta 17).
- 10/01/2026 → 10/03/2026 = 60 dias (2 meses comerciais; já estava correto em meses).

## Mudanças técnicas

### 1. `src/lib/calc.ts`

Adicionar helper puro:

```ts
/** Diferença em dias usando mês comercial de 30 dias (ignora qualquer dia 31). */
export function diffDiasComerciais(inicio: Date, fim: Date): number
```

Implementação: normaliza para meia-noite, percorre dia a dia de `inicio` até `fim` e incrementa o contador apenas quando `date.getDate() !== 31`. Retorna 0 se `fim <= inicio`. Suporta intervalos longos (varre por iteração de datas; tudo client-side, sem custo relevante).

Substituir os usos de `differenceInCalendarDays` voltados a cálculo proporcional por `diffDiasComerciais`:

- `calcularProporcional`:
  - `diasNovo = diffDiasComerciais(dataMudanca, proximoVencimento)`
  - `diasAntigo = diffDiasComerciais(inicioCiclo, dataMudanca)` onde `inicioCiclo` continua sendo `proximoVencimento - 30 dias`
  - `diasAdicionais = diffDiasComerciais(proximoVencimento, novoVencimento)`
- `calcularMultaAvancada`:
  - `tempoContratoMeses = Math.floor(diffDiasComerciais(dataInstalacao, hoje) / 30)` — mantém consistência da convenção comercial. A contagem de meses pausados via `differenceInCalendarMonths` continua igual (já trabalha em meses).

### 2. `src/routes/vencimento.tsx`

- Trocar `differenceInCalendarDays(novoVenc, vencAtual)` por `diffDiasComerciais(vencAtual, novoVenc)` no cálculo de `diasAdicionais`.
- Importar `diffDiasComerciais` de `@/lib/calc`.
- Nenhuma mudança de UI/copy.

### 3. `src/routes/index.tsx` e `src/routes/multa.tsx`

- Verificar se há uso direto de `differenceInCalendarDays` para contagem de dias proporcionais. Se houver, substituir pelo helper. Se só consomem os resultados de `calc.ts`, nenhuma mudança é necessária.

## Fora de escopo

- Nenhuma alteração visual.
- Página `/sobre` (texto das fórmulas) pode receber uma nota curta sobre "dia 31 não conta" em iteração futura, se solicitado.
- Cálculo de meses pausados por datas (10/01→10/03 = 2 meses) já está correto e não muda.

## Validação

- Conferir manualmente os exemplos acima na tela `/vencimento` (15/01→31/01 deve dar 15 dias, não 16).
- Conferir na tela `/` que mudança em mês de 31 dias gera valor proporcional batendo com `dias * mensalidade/30`.
