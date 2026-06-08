# Telecom Calc - Calculadora Financeira para Telecomunicações

Aplicação web para cálculos financeiros especializados em telecomunicações, incluindo cálculos proporcionais, ajustes de vencimento e multas por fidelidade.

## 📋 Features

- **Cálculo Proporcional**: Planos de upgrade/downgrade com cálculos precisos
- **Ajuste de Vencimento**: Cálculos de diária para ajustes de data
- **Multa por Fidelidade**: Penalidades contratuais com avançado suporte a suspensão
- **Busca de Clientes**: Interface de busca com banco de dados estático
- **Dark Theme**: Interface otimizada para visualização prolongada
- **Responsivo**: Design mobile-first

## 🚀 Tecnologias

- **Framework**: TanStack Start (React 19 + SSR)
- **Routing**: TanStack Router (file-based)
- **Styling**: Tailwind CSS v4
- **Build**: Vite 7
- **Deployment**: Cloudflare Workers / Docker / Nixpacks
- **Language**: TypeScript

## 🛠️ Instalação

```bash
# Instalar dependências
npm install

# Desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview
npm run preview
```

## 📦 Deploy

### Cloudflare Workers (Recomendado)

```bash
# Deploy para Cloudflare
npx wrangler deploy
```

### Docker

```bash
# Build local
docker build -t telecom-calc .

# Rodar via Docker Compose
docker-compose up -d
```

### Coolify (via GitHub)

1. Conectar repositório ao Coolify
2. Configurar variáveis de ambiente
3. Usar `Dockerfile` ou `nixpacks.toml`

## 🔧 Variáveis de Ambiente

```bash
NODE_ENV=production
TZ=America/Sao_Paulo
PORT=80

# Cloudflare (opcional)
CLOUDFLARE_API_TOKEN=your_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
```

## 📁 Estrutura

```
src/
├── routes/          # Rotas baseadas em arquivos
├── components/      # Componentes React
├── lib/           # Utilitários e configurações
├── data/          # Dados estáticos
└── hooks/         # Custom hooks
```

## 🔒 Segurança

- Dados de clientes armazenados localmente
- Nenhuma API externa necessária
- Cálculos realizados no client-side
- Sem armazenamento de informações sensíveis

## 📄 Licença

Private - Telecom Calculator Tool
