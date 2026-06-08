## Problema

Em `src/lib/calc.ts`, `calcularProporcional` usa:

1. `MONTHLY_DAYS = 30` fixo como tamanho do ciclo.
2. `diffDiasComerciais` que **descarta todo dia 31** do calendário.
3. Cálculo independente de `diasNovo` e `diasAntigo`, sem fechar o ciclo.

No exemplo 08/06→25/06 (ciclo 26/05→25/06), o `diffDiasComerciais` remove o 31/05 do plano antigo, resultando em 12 + 17 = 29 dias. Em meses com 31 dias, fevereiro, ou ciclos de 28/29/31, o erro se repete.

## Correção

Reescrever a parte de contagem de dias do `calcularProporcional` para:

1. **Calcular o ciclo real** (`diasCiclo`) a partir das datas de vencimento, suportando 28/29/30/31:
   - `inicioCiclo = proximoVencimento - 1 mês` (usando `addMonths(proxVenc, -1)` de date-fns, que respeita fim de mês).
   - `diasCiclo = differenceInCalendarDays(proximoVencimento, inicioCiclo)`.

2. **Calcular `diasNovo` com contagem inclusiva correta** (do dia da mudança, inclusive, até o vencimento):
   - `diasNovo = differenceInCalendarDays(proximoVencimento, dataMudanca)` (mantém regra atual: o dia da mudança já conta como primeiro dia do novo plano).
   - Clamp em `[0, diasCiclo]`.

3. **Derivar `diasAntigo` por complemento** para garantir o invariante:
   - `diasAntigo = diasCiclo - diasNovo`.
   - Isso elimina off-by-one e zera o erro de dia 31.

4. **Diárias passam a usar o ciclo real**:
   - `diariaAntiga = valorAtual / diasCiclo`.
   - `diariaNova = valorNovo / diasCiclo`.
   - Assim `diasAntigo*diariaAntiga + diasNovo*diariaNova` nunca passa do valor cheio do mês.

5. **Dias adicionais (mudança de vencimento)** continuam via `differenceInCalendarDays(novoVencimento, proximoVencimento)` (sem pular dia 31).

6. **Boleto em aberto**: mantém regra atual (cobra integral) + soma proporcional da mudança no mesmo subtotal, já coberto pelo fluxo existente — apenas validado pelos testes novos.

7. **Arredondamento financeiro**: arredondar `valorAntigoCobrar`, `valorNovoCobrar`, `valorAdicional`, `valorBoleto` para 2 casas e ajustar 1 centavo no maior componente se o `total` divergir do esperado, evitando "perda" de R$ 0,01.

## Testes

Adicionar `src/lib/calc.test.ts` cobrindo:

- Mudança no início do ciclo (1º dia).
- Mudança no meio (cenário do bug: 08/06→25/06, espera 13 + 17 = 30, R$ 43,29 + R$ 84,94).
- Mudança no último dia.
- Fevereiro (28 e 29 dias — ano bissexto).
- Meses com 31 dias (ciclo 25/05→25/06 = 31 dias).
- Boleto em aberto ligado e desligado.
- Pré-pago (complemento) e pós-pago.

Rodar com `bunx vitest run src/lib/calc.test.ts`.

## Arquivos afetados

- `src/lib/calc.ts` — reescrever bloco de contagem de dias e diárias dentro de `calcularProporcional`; manter assinatura pública.
- `src/lib/calc.test.ts` — novo arquivo de testes.
- Nenhuma mudança em UI (`src/routes/index.tsx`); os campos exibidos já vêm do resultado.

## Detalhes técnicos

```ts
import { addMonths, differenceInCalendarDays } from "date-fns";

const inicioCiclo = addMonths(proximoVencimento, -1);
const diasCiclo = Math.max(1, differenceInCalendarDays(proximoVencimento, inicioCiclo));
const diasNovoRaw = differenceInCalendarDays(proximoVencimento, dataMudanca);
const diasNovo = Math.min(diasCiclo, Math.max(0, diasNovoRaw));
const diasAntigo = diasCiclo - diasNovo;

const diariaAntiga = valorAtual / diasCiclo;
const diariaNova   = valorNovo  / diasCiclo;
```

`diffDiasComerciais` permanece exportado (usado em `calcularMultaAvancada`), mas não é mais usado no proporcional.
