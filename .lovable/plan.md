## Objetivo
Adicionar uma nova página **Clientes** ao projeto para buscar clientes antigos por ID ou nome, usando uma base de dados local.

## Adaptações ao stack do projeto
O projeto é TanStack Start + TypeScript + Tailwind + shadcn/ui (não CRA/React puro). Vou seguir as convenções existentes em vez do esqueleto `/pages/*.jsx` sugerido:

- Rota nova em `src/routes/clientes.tsx` (TanStack file-based routing) — equivalente a `ClientesAntigos.jsx`.
- Componentes em `src/components/clientes/` (`BuscaCliente.tsx`, `ClienteCard.tsx`, `ClienteDetalhes.tsx`).
- Base de dados em `src/data/clientes-db.ts` (TypeScript, exportando `baseDadosContratos` com o tipo `Contrato`). Inicialmente com os 2 registros de exemplo do prompt — o usuário poderá colar a base completa depois.
- Link no `Header` (`src/components/Header.tsx`) com ícone `Users`.

## Funcionalidades
1. **Busca dinâmica** com `useState` + `useMemo`, debounce de 200ms via `useDeferredValue`.
   - Match por `id.includes(termo)` OU `cliente` normalizado (lowercase + remoção de acentos via `String.normalize("NFD").replace(/\p{Diacritic}/gu, "")`) `.includes(termo normalizado)`.
2. **Input** com `Search` icon, `autoFocus`, botão **limpar** (`X`) quando há texto.
3. **Lista de resultados** em grid responsivo de cards (`ClienteCard`) mostrando nome, ID, categoria, cidade, ciclo, grupo, valor — com ícones Lucide (`User`, `Hash`, `Tag`, `MapPin`, `RefreshCw`, `Users`, `DollarSign`).
4. **Estados**:
   - Sem termo: hint para começar a digitar.
   - Carregando (enquanto `deferredValue !== value`): skeletons (`@/components/ui/skeleton`).
   - Sem resultados: mensagem "Nenhum cliente encontrado".
   - Com resultados: contagem "N clientes encontrados".
5. **Detalhes**: clique no card abre `Sheet` (drawer lateral do shadcn) com todos os campos formatados e botão fechar.
6. **Performance**: limitar render a 100 primeiros resultados (com aviso se houver mais), `useMemo` para filtragem.

## Design
- Usa tokens semânticos do `src/styles.css` (sem cores hardcoded).
- Cards com `bg-card`, `border-border`, hover sutil, `rounded-xl`, transição suave.
- Valor formatado em destaque com cor `primary`.
- Layout responsivo: 1 coluna mobile, 2 colunas md, 3 colunas lg.

## Arquivos
- **Novo** `src/data/clientes-db.ts` — exporta `baseDadosContratos: Contrato[]` e `type Contrato`.
- **Novo** `src/routes/clientes.tsx` — rota `/clientes` com `head()` (title/description) e composição dos componentes.
- **Novo** `src/components/clientes/BuscaCliente.tsx` — input controlado + botão limpar.
- **Novo** `src/components/clientes/ClienteCard.tsx` — card de resultado.
- **Novo** `src/components/clientes/ClienteDetalhes.tsx` — `Sheet` com detalhes.
- **Editado** `src/components/Header.tsx` — adiciona item "Clientes" (`Users` icon → `/clientes`).
- `src/routeTree.gen.ts` é regenerado automaticamente.

## Fora de escopo
- Carregar uma base completa de clientes — começo com os 2 exemplos; o usuário substitui depois colando o array real.
- Persistência, edição, autenticação.
