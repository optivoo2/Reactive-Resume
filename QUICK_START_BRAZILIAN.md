# Quick Start Guide - Brazilian Market Implementation

## 🚀 Implementação Rápida (10-15 dias)

### Dia 1-2: Setup Inicial

```bash
# 1. Fork o repositório
git clone https://github.com/[seu-usuario]/Reactive-Resume.git
cd Reactive-Resume

# 2. Instalar dependências
pnpm install

# 3. Configurar ambiente brasileiro
cp .env.example .env
# Editar .env com configurações brasileiras
```

### Dia 3-5: Database & Backend

1. **Atualizar Schema Prisma**

```bash
# Copiar novo schema
cp tools/prisma/schema-brazilian.prisma tools/prisma/schema.prisma

# Gerar migration
pnpm prisma:migrate:dev --name add-credit-system

# Atualizar cliente Prisma
pnpm prisma:generate
```

2. **Adicionar módulos no backend**

```bash
# Criar estrutura de pastas
mkdir -p apps/server/src/credits
mkdir -p apps/server/src/payment

# Copiar arquivos já criados
# - credits.service.ts
# - payment.service.ts
```

3. **Registrar módulos em app.module.ts**

### Dia 6-8: Frontend

1. **Adicionar componentes de crédito**

```bash
# Criar estrutura
mkdir -p apps/client/src/components/credits
mkdir -p apps/client/src/pages/dashboard/credits

# Copiar arquivos já criados
# - CreditDisplay.tsx
# - page.tsx (página de compra)
```

2. **Atualizar navegação**

- Adicionar link para compra de créditos no dashboard
- Adicionar display de créditos no header

### Dia 9-10: Integração de Pagamento

1. **PagSeguro (Recomendado)**

```bash
npm install pagseguro-nodejs
```

2. **Configurar Webhooks**

- Endpoint: `/api/payment/webhook/pagseguro`
- Configurar no painel PagSeguro

### Dia 11-12: Features Virais

1. **Sistema de Referência**

- Já implementado no credits.service.ts
- Adicionar página de compartilhamento

2. **Bônus por Ações**

- Compartilhar no LinkedIn
- Escrever review
- Indicar amigos

### Dia 13-15: Testes & Deploy

1. **Testar fluxo completo**

- Registro com código de referência
- Compra de créditos
- Uso de créditos
- Exportações premium

2. **Deploy**

```bash
# Build
pnpm build

# Docker
docker-compose -f compose.yml up -d
```

## 💰 Configuração de Preços

### Custos de Créditos

```javascript
const CREDIT_COSTS = {
  CREATE_RESUME: 1, // Após currículo grátis
  PREMIUM_TEMPLATE: 2, // Templates profissionais
  AI_IMPROVE_TEXT: 1, // Melhorar texto com IA
  AI_TRANSLATE: 2, // Traduzir currículo
  EXPORT_DOCX: 3, // Exportar para Word
  REMOVE_WATERMARK: 5, // Remover marca d'água
};
```

### Pacotes de Créditos

- **Básico**: 5 créditos por R$ 9,90
- **Popular**: 15 créditos por R$ 24,90
- **Profissional**: 30 créditos por R$ 39,90
- **Empresarial**: 100 créditos por R$ 99,90

## 🎯 Checklist de Implementação

- [ ] Configurar português como idioma padrão
- [ ] Adicionar sistema de créditos ao banco
- [ ] Implementar serviço de créditos
- [ ] Criar interface de compra
- [ ] Integrar pagamento (PIX/Cartão)
- [ ] Adicionar restrições por crédito
- [ ] Implementar sistema de referência
- [ ] Criar landing page brasileira
- [ ] Adicionar termos de uso em PT-BR
- [ ] Configurar e-mails em português

## 🔧 Variáveis de Ambiente

```env
# Idioma padrão
DEFAULT_LOCALE=pt-BR

# Pagamento
PAGSEGURO_EMAIL=seu-email@dominio.com
PAGSEGURO_TOKEN=seu-token
PAGSEGURO_SANDBOX=true

# PIX
PIX_KEY=sua-chave-pix@email.com
MERCHANT_NAME=Reactive Resume Brasil

# Créditos
SIGNUP_BONUS_CREDITS=3
REFERRAL_BONUS_REFERRER=3
REFERRAL_BONUS_REFERRED=2

# Features
FREE_RESUME_LIMIT=1
ENABLE_WATERMARK=true
```

## 📱 Marketing Rápido

### Mensagens Principais

1. **"Crie seu Currículo Grátis"** - Começar sem custo
2. **"Sem Mensalidades"** - Pague apenas quando precisar
3. **"100% em Português"** - Totalmente localizado
4. **"Compartilhe e Ganhe"** - Sistema viral

### Canais de Divulgação

- LinkedIn (profissionais)
- Instagram (jovens profissionais)
- WhatsApp (compartilhamento viral)
- Grupos de Facebook de emprego

## 🚨 Importante

1. **LGPD Compliance**

   - Adicionar política de privacidade
   - Consentimento para dados
   - Opção de deletar conta

2. **Nota Fiscal**

   - Integrar com sistema de NF-e
   - Ou usar intermediador (PagSeguro já fornece)

3. **Suporte**
   - WhatsApp Business
   - Email em português
   - FAQ em português

## 🎉 Pronto para Lançar!

Com essas mudanças mínimas, você terá:

- ✅ Sistema de créditos funcionando
- ✅ Pagamentos brasileiros (PIX!)
- ✅ Interface 100% em português
- ✅ Sistema viral de crescimento
- ✅ Modelo sustentável de receita

**Tempo total estimado: 10-15 dias com 1 desenvolvedor**

Boa sorte com o lançamento! 🚀🇧🇷
