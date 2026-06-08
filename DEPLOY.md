# Coolify Deployment Configuration

## 🚀 Deploy via Coolify

### Pré-requisitos

1. Conta Coolify configurada
2. Repositório GitHub conectado ao Coolify
3. Variáveis de ambiente configuradas

### Método 1: Docker Deployment (Recomendado)

#### Passos:

1. **Conectar Repositório**
   - Adicionar novo serviço no Coolify
   - Conectar repositório GitHub `fin-tool`

2. **Configuração Docker**
   - Build File: `Dockerfile`
   - Build Command: `npm run build`
   - Start Command: `./scripts/start.sh`
   - Port: `80`

3. **Variáveis de Ambiente**

   ```bash
   NODE_ENV=production
   TZ=America/Sao_Paulo
   PORT=80
   ```

4. **Configurações Adicionais**
   - Habilitar Auto Deploy
   - Configurar healthchecks
   - Definir recursos (CPU/RAM)

#### Advantages:

- Build otimizado com multi-stage
- Healthchecks automáticos
- Controle total sobre o ambiente
- Melhor performance

### Método 2: Nixpacks Deployment (Simpler)

#### Passos:

1. **Configuração Automática**
   - Coolify detectará automaticamente `nixpacks.toml`
   - Build Command: `npm run build`
   - Start Command: `./scripts/start.sh`

2. **Variáveis de Ambiente**
   ```bash
   NODE_ENV=production
   TZ=America/Sao_Paulo
   PORT=80
   ```

#### Advantages:

- Configuração zero
- Build mais rápido
- Menor complexidade
- Ideal para projetos simples

### Configuração de Domínio

1. **Configurar DNS**
   - Adicionar domínio no Coolify
   - Apontar registros A/AAAA

2. **SSL/HTTPS**
   - Certificado gratuito via Let's Encrypt
   - Renovação automática

3. **Configurações de Segurança**
   - Firewall básico
   - Rate limiting opcional

### Monitoramento

1. **Logs**
   - Acessar logs via Coolify dashboard
   - Configurar alertas

2. **Performance**
   - Monitoramento de recursos
   - Healthchecks automáticos

### Backup e Recuperação

1. **Backup Automático**
   - Backup diário de configurações
   - Exportação de dados

2. **Recuperação**
   - Restauração com um clique
   - Rollback versões

### CI/CD com GitHub Actions

O projeto inclui workflow de CI/CD em `.github/workflows/ci.yml`:

- **Lint + Test + Build** em todo push/PR
- **Docker Build** para validação da imagem
- **Deploy no Coolify** via webhook (configure `COOLIFY_WEBHOOK_URL` nas secrets do GitHub)

### Custo Estimado

- **Coolify Pro**: ~$5-20/mês
- **Domínio**: ~$10-15/ano

### Links Úteis

- [Coolify Documentation](https://coolify.io/docs)
- [TanStack Start](https://tanstack.com/start)
- [Nitro (Node Server)](https://nitro.unjs.io/)
