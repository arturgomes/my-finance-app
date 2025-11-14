# Landing Page - Página Inicial Pública

**Prioridade:** P0 (Crítico para aquisição de usuários)
**Status:** Planejamento
**Data:** 2025-10-17

---

## 1. Visão Geral

### Objetivo
Criar uma landing page pública e atrativa para usuários não autenticados, destacando o valor do My Billings e convertendo visitantes em usuários registrados.

### Valor de Negócio
- Converter visitantes em usuários registrados
- Comunicar propostas de valor principais
- Reduzir taxa de rejeição e aumentar conversões de trial
- **KPIs:** Taxa de conversão, tempo na página, CTR dos CTAs

### Personas-Alvo
- Indivíduos buscando gestão de finanças pessoais
- Usuários frustrados com planilhas ou ferramentas complexas
- Usuários conscientes do orçamento querendo visibilidade financeira

---

## 2. Histórias de Usuário

### Histórias Principais

**HU-1: Compreender o Valor do App**
> Como **visitante**, quero ver o que o app faz de forma clara, para que eu possa decidir se vale a pena experimentar.

**HU-2: Entender os Benefícios**
> Como **potencial usuário**, quero entender os benefícios principais, para que eu saiba como isso resolve meus problemas de controle financeiro.

**HU-3: Acesso Rápido a Registro/Login**
> Como **visitante**, quero opções claras de cadastro e login, para que eu possa começar rapidamente.

**HU-4: Experiência Responsiva**
> Como **visitante mobile**, quero uma experiência responsiva, para que eu possa explorar de qualquer dispositivo.

### Casos Extremos

**HU-5: Retornante Rápido ao Login**
> Como **visitante retornante**, quero acesso rápido ao login, para que eu não precise ler conteúdo de marketing novamente.

**HU-6: Redirecionamento de Usuário Autenticado**
> Como **usuário logado**, devo ser redirecionado ao dashboard, para que eu não veja conteúdo de marketing desnecessariamente.

---

## 3. Critérios de Aceitação

### CA-1: Estrutura da Página
- **Dado que** sou um usuário não autenticado
- **Quando** visito a URL raiz (`/`)
- **Então** vejo uma landing page com header, seção hero, seção de funcionalidades e footer

### CA-2: Navegação no Header
- **Dado que** estou na landing page
- **Quando** visualizo o header
- **Então** vejo CTAs de "Entrar" e "Cadastrar"
- **E** o header é fixo no scroll

### CA-3: Seção Hero
- **Dado que** estou na landing page
- **Quando** visualizo a seção hero
- **Então** vejo um título atraente, subtítulo e CTA primário
- **E** o CTA leva ao fluxo de cadastro

### CA-4: Vitrine de Funcionalidades
- **Dado que** estou na landing page
- **Quando** rolo até a seção de funcionalidades
- **Então** vejo 6 funcionalidades principais com ícones e descrições
- **E** funcionalidades destacam:
  - ✅ **Rastreamento de Transações** - Categorize e acompanhe todas as despesas
  - ✅ **Orçamentos Inteligentes** - Defina orçamentos e monitore gastos em tempo real
  - ✅ **Planejamento de Metas** - Economize para o que importa com acompanhamento de progresso
  - ✅ **Gestão de Empréstimos** - Acompanhe parcelas e cronogramas de pagamento
  - ✅ **Agregação de Contas** - Veja todas as contas em um só lugar
  - ✅ **Relatórios Perspicazes** - Entenda padrões de gastos com visualizações

### CA-5: Design Responsivo
- **Dado que** estou em qualquer dispositivo (mobile, tablet, desktop)
- **Quando** visualizo a landing page
- **Então** todas as seções são legíveis e CTAs são acessíveis
- **E** imagens/layouts se adaptam adequadamente

### CA-6: Redirecionamento de Autenticados
- **Dado que** estou logado
- **Quando** visito `/`
- **Então** sou redirecionado para `/dashboard`

### CA-7: Performance
- **Dado que** carrego a landing page
- **Quando** medido
- **Então** First Contentful Paint < 1.5s
- **E** Total Blocking Time < 300ms

---

## 4. Funcionalidades em Destaque

### 🧾 Rastreamento de Transações
**Descrição:** Categorize e acompanhe todas as suas receitas e despesas de forma simples e organizada.

**Benefícios:**
- Visibilidade total das movimentações financeiras
- Categorização automática e manual
- Histórico completo e pesquisável

---

### 🎯 Orçamentos Inteligentes
**Descrição:** Defina orçamentos por categoria e monitore seus gastos em tempo real.

**Benefícios:**
- Alertas quando se aproximar do limite
- Visualização de progresso com barras e porcentagens
- Comparação com períodos anteriores

---

### 📈 Planejamento de Metas
**Descrição:** Economize para o que realmente importa com acompanhamento visual do progresso.

**Benefícios:**
- Defina metas de curto, médio e longo prazo
- Acompanhe progresso com indicadores visuais
- Calcule quanto economizar por mês

---

### 💳 Gestão de Empréstimos
**Descrição:** Controle empréstimos, financiamentos e parcelas com clareza total.

**Benefícios:**
- Visualize cronograma de pagamentos
- Acompanhe saldo devedor atualizado
- Notificações de vencimento de parcelas

---

### 🏦 Agregação de Contas
**Descrição:** Centralize todas as suas contas bancárias, carteiras e investimentos em um único lugar.

**Benefícios:**
- Visão consolidada do patrimônio
- Saldo total atualizado
- Fácil movimentação entre contas

---

### 📊 Relatórios Perspicazes
**Descrição:** Entenda seus padrões de gastos com gráficos e visualizações intuitivas.

**Benefícios:**
- Gráficos de evolução patrimonial
- Análise de gastos por categoria
- Identificação de despesas recorrentes

---

## 5. Dependências e Restrições

### Dependências Técnicas
- Sistema de autenticação existente (fluxos de login/cadastro)
- Componentes de UI existentes (`packages/web` e `packages/ui`)
- Next.js ou React Router para roteamento
- Gerenciamento de estado de autenticação

### Dependências de Funcionalidades
- Fluxos de autenticação devem estar funcionais
- Biblioteca de componentes UI disponível

### Restrições
- Não quebrar rotas autenticadas existentes
- Manter compatibilidade com componente Header existente
- Reutilizar sistema de design existente

### Segurança/Compliance
- Nenhuma PII exibida em página pública
- Aviso de cookies compatível com GDPR (se aplicável)

---

## 6. Fora do Escopo

- Página de preços (iteração futura)
- Demos/screenshots detalhados de funcionalidades
- Conteúdo em vídeo
- Depoimentos/prova social
- Seções de blog ou marketing de conteúdo
- Suporte multi-idioma
- Infraestrutura de testes A/B
- Dashboard de analytics para rastreamento de conversão

---

## 7. Métricas de Sucesso

### KPIs Quantificáveis
- **Taxa de conversão de cadastro:** Meta > 5% dos visitantes
- **Taxa de rejeição:** Meta < 60%
- **Tempo médio na página:** Meta > 45 segundos
- **CTR dos CTAs:** Meta > 15%

### Mudanças Esperadas no Comportamento do Usuário
- Aumento de usuários registrados semana a semana
- Redução de desistência entre landing → cadastro

---

## 8. Considerações Técnicas

### Pacotes Afetados
- `packages/web` - Componente da landing page, roteamento
- Potencialmente `packages/ui` - Componentes UI compartilhados

### Mudanças no Schema do Banco
- Nenhuma necessária

### Contratos de API
- Nenhum necessário (conteúdo estático)
- API de verificação de auth para lógica de redirecionamento

### Integrações de Terceiros
- Nenhuma necessária inicialmente

### Roteamento
- `/` - Landing page (não autenticado)
- `/` - Redireciona para `/dashboard` (autenticado)
- Preservar rotas existentes `/auth/login`, `/auth/signup`

---

## 9. Requisitos de UI/UX

### Fluxos de Usuário Principais

**Fluxo 1: Conversão Primária**
1. Visitante chega → Lê hero → Clica "Começar" → Fluxo de cadastro

**Fluxo 2: Conversão Pós-Exploração**
2. Visitante chega → Rola para funcionalidades → Convencido → Clica CTA → Cadastro

**Fluxo 3: Retorno Rápido**
3. Usuário retornante → Clica "Entrar" no header → Fluxo de login

### Mobile vs Desktop
- **Mobile:** Layout de coluna única, menu hamburger se necessário
- **Desktop:** Grid de funcionalidades multi-coluna, hero proeminente

### Acessibilidade
- Conformidade WCAG 2.1 AA
- HTML semântico
- Suporte a navegação por teclado
- Contraste de cor suficiente
- Texto alternativo para todas as imagens/ícones

### Princípios de Design
- Limpo, moderno, confiável
- Enfatizar simplicidade (vs complexidade dos concorrentes)
- Hierarquia visual: Hero > Funcionalidades > CTA

---

## 10. Estrutura de Arquivos Proposta

```
packages/web/src/
├── pages/
│   └── LandingPage/
│       ├── index.tsx                    # Componente principal da página
│       ├── HeroSection.tsx              # Hero com CTA
│       ├── FeaturesSection.tsx          # Grid de funcionalidades
│       ├── FeatureCard.tsx              # Card individual de funcionalidade
│       └── LandingPage.spec.tsx         # Testes
├── components/
│   ├── layout/
│   │   ├── PublicHeader.tsx             # Header público (novo)
│   │   └── LandingLayout.tsx            # Layout público (novo)
│   └── auth/
│       └── PublicRoute.tsx              # Guard de rota (novo, opcional)
└── router.tsx                           # Roteamento atualizado
```

---

## 11. Plano de Implementação

### Fase 1: Estrutura de Rota e Layout
1. Criar componente `PublicHeader`
2. Criar componente `LandingLayout`
3. Atualizar configuração do router
4. Implementar lógica de redirecionamento de autenticados

### Fase 2: Componentes de Conteúdo
1. Criar `HeroSection` com headline, subheadline e CTA
2. Criar `FeatureCard` reutilizável
3. Criar `FeaturesSection` com grid das 6 funcionalidades
4. Integrar seções na `LandingPage`

### Fase 3: Integração de Autenticação
1. Adicionar lógica de guard de rota
2. Conectar CTAs às rotas de auth
3. Preservar fluxos de auth existentes

### Fase 4: Testes e Polimento
1. Testes unitários de componentes
2. Testes de integração de roteamento
3. Verificação de design responsivo
4. Auditoria de acessibilidade
5. Verificação de performance (LCP, CLS)

---

## 12. Cenários de Teste

### Prioridade 1: Caminhos Felizes Críticos

**CT-1: Usuário Não Autenticado Visita Raiz**
- Dado: Usuário não está logado
- Quando: Usuário navega para `/`
- Então: Landing page carrega com hero, funcionalidades e CTAs
- E: Botões "Entrar" e "Cadastrar" visíveis no header

**CT-2: Fluxo de Cadastro da Landing Page**
- Dado: Usuário está na landing page
- Quando: Usuário clica no CTA "Começar" no hero
- Então: Usuário é redirecionado para `/register`
- E: Formulário de cadastro é exibido

**CT-3: Fluxo de Login do Header**
- Dado: Usuário está na landing page
- Quando: Usuário clica no botão "Entrar" no header
- Então: Usuário é redirecionado para `/login`
- E: Formulário de login é exibido

**CT-4: Usuário Autenticado Redirecionado**
- Dado: Usuário está logado
- Quando: Usuário navega para `/`
- Então: Usuário é automaticamente redirecionado para `/dashboard`
- E: Conteúdo do dashboard carrega

### Prioridade 2: Casos Extremos

**CT-5: Layout Responsivo Mobile**
- Dado: Usuário visita landing page no mobile (375px de largura)
- Quando: Página carrega
- Então: Todas as seções empilham verticalmente
- E: CTAs são amigáveis ao toque (min 44px de área de toque)
- E: Sem scroll horizontal

**CT-6: Layout Responsivo Tablet**
- Dado: Usuário visita landing page no tablet (768px de largura)
- Quando: Página carrega
- Então: Cards de funcionalidades exibem em grid de 2 colunas
- E: Elementos do header adequadamente espaçados

### Prioridade 3: Acessibilidade

**CT-7: Navegação por Teclado**
- Dado: Usuário navega apenas via teclado
- Quando: Usuário percorre página com Tab
- Então: Ordem de foco é lógica (header → hero CTA → funcionalidades)
- E: Todos os CTAs são alcançáveis via Tab
- E: Indicadores de foco visuais são visíveis

**CT-8: Compatibilidade com Leitor de Tela**
- Dado: Usuário usa leitor de tela (VoiceOver/NVDA)
- Quando: Página é anunciada
- Então: Estrutura da página é clara (cabeçalhos, landmarks)
- E: Todas as imagens têm texto alternativo significativo
- E: CTAs têm labels descritivos

**CT-9: Contraste de Cor**
- Dado: Usuário tem deficiência visual
- Quando: Visualiza landing page
- Então: Todo texto atende proporção de contraste WCAG AA (4.5:1 para corpo, 3:1 para texto grande)
- E: CTAs têm contraste suficiente contra o fundo

### Prioridade 4: Performance

**CT-10: First Contentful Paint**
- Dado: Usuário em desktop com conexão a cabo
- Quando: Landing page carrega
- Então: FCP < 1.5 segundos
- E: Texto do hero visível imediatamente

**CT-11: Time to Interactive**
- Dado: Usuário em mobile com conexão 4G
- Quando: Landing page carrega
- Então: TTI < 3 segundos
- E: CTAs são clicáveis sem delay

---

## 13. Estratégia de Execução de Testes

**Testes Automatizados:**
- Testes unitários: Renderização de componentes, validação de props
- Testes de integração: Lógica de roteamento, redirecionamentos de auth
- Testes E2E: Fluxos completos de usuário (CT-1, CT-2, CT-3, CT-4)

**Testes Manuais:**
- Design responsivo (CT-5, CT-6)
- Acessibilidade (CT-7, CT-8, CT-9)
- Polimento visual

**Testes de Performance:**
- Lighthouse CI para CT-10, CT-11
- WebPageTest para simulação de rede lenta

---

## 14. Componentes Reutilizados

**Do Pacote UI:**
- `Button` de `@my-billings/ui`
- `Card` de `@my-billings/ui`
- Ícones de `lucide-react`

**Novos Componentes:**
- `PublicHeader`
- `LandingLayout`
- `LandingPage` + sub-componentes (Hero, Features, FeatureCard)
- Opcional: `PublicRoute` guard

---

## 15. Notas de Handoff para Engenharia

### Sequência de Implementação
1. Criar `PublicHeader` component
2. Criar `LandingLayout` component
3. Criar `LandingPage` e sub-componentes (Hero, Features, FeatureCard)
4. Atualizar router com nova rota de landing e lógica de redirecionamento
5. Adicionar testes para componentes e roteamento
6. Polimento visual e acessibilidade

### Estratégia de Reuso de Componentes
- Reutilizar componente `Header` existente com estado de auth
- Aproveitar componentes button, card, icon existentes do pacote UI
- Considerar criar `<LandingLayout>` separado do layout autenticado

### Fases de Implementação
1. **Fase 1 (MVP):** Hero + Funcionalidades + Header com CTAs
2. **Fase 2:** Polimento de animações, otimização de performance
3. **Fase 3:** Infraestrutura de testes A/B (futuro)

---

**Pronto para implementação com QCODE + TDD.**
