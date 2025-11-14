# PRD: App de Controle Financeiro Pessoal

## 1. Visão Geral do Produto

O aplicativo de Controle Financeiro Pessoal será uma solução abrangente para gerenciar finanças pessoais, permitindo rastreamento de receitas e despesas, gerenciamento de múltiplos cartões de crédito, controle de contas domésticas, monitoramento de empréstimos e criação de planos financeiros.

## 2. Objetivos Principais

- Proporcionar visibilidade clara da situação financeira atual do usuário
- Facilitar o rastreamento de todas as transações financeiras
- Permitir o gerenciamento eficiente de dívidas e empréstimos
- Oferecer ferramentas de planejamento financeiro
- Alertar sobre vencimentos e pagamentos atrasados

## 3. Requisitos Funcionais

### Gestão de Transações
- Cadastro de receitas recorrentes e eventuais
- Registro de despesas com categorização
- Vinculação de transações a contas ou cartões específicos
- Suporte a transações parceladas
- Importação de extratos bancários/cartões

### Contas e Cartões
- Cadastro de múltiplas contas bancárias
- Gerenciamento de cartões de crédito (limite, data de fechamento, vencimento)
- Visão consolidada de saldo disponível
- Acompanhamento de fatura de cartões

### Empréstimos e Financiamentos
- Cadastro de empréstimos com condições (valor, prazo, taxa, parcelas)
- Acompanhamento de financiamentos
- Alerta de parcelas atrasadas
- Simulação de quitação antecipada

### Planejamento Financeiro
- Definição de orçamentos por categoria
- Metas financeiras de curto e longo prazo
- Projeção de fluxo de caixa
- Análise de gastos por período e categoria

### Relatórios e Insights
- Dashboard com resumo financeiro
- Relatórios personalizáveis (mensal, trimestral, anual)
- Gráficos de evolução patrimonial
- Análise de tendências de gastos

## 4. Requisitos Não-Funcionais

### Performance
- Tempo de resposta inferior a 1s para operações regulares
- Suporte a operações offline com sincronização posterior

### Segurança
- Criptografia de dados sensíveis (AES-256)
- Autenticação com suporte a biometria
- Backup automático de dados

### Usabilidade
- Interface intuitiva com foco em simplicidade
- Fluxos de cadastro otimizados (poucos toques)
- Adaptação para diferentes tamanhos de tela

### Tecnologia
- Aplicativo híbrido (React + TypeScript)
- Backend com Node.js e GraphQL
- Banco de dados relacional para core financeiro
- Cache local para operações offline

## 5. Modelagem de Dados

```typescript
// Entidades principais com relacionamentos

interface Usuario {
  id: string;
  nome: string;
  email: string;
  configuracoes: Configuracao;
  contas: Conta[];
  cartoes: Cartao[];
  categorias: Categoria[];
  transacoes: Transacao[];
  emprestimos: Emprestimo[];
  metas: Meta[];
}

interface Conta {
  id: string;
  descricao: string;
  tipoConta: TipoConta; // Corrente, Poupança, Investimento
  saldoAtual: number;
  instituicao: string;
  cor: string;
  transacoes: Transacao[];
  ativa: boolean;
}

interface Cartao {
  id: string;
  descricao: string;
  bandeira: string;
  limite: number;
  diaFechamento: number;
  diaVencimento: number;
  faturaAtual: number;
  transacoes: Transacao[];
  ativo: boolean;
}

interface Categoria {
  id: string;
  descricao: string;
  tipo: TipoCategoria; // Receita, Despesa
  icone: string;
  cor: string;
  orcamento?: number;
  subcategorias?: Categoria[];
}

interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  data: Date;
  dataEfetivacao?: Date;
  tipo: TipoTransacao; // Receita, Despesa, Transferência
  categoria: Categoria;
  conta?: Conta;
  cartao?: Cartao;
  recorrente: boolean;
  parcelada: boolean;
  parcelas?: Parcela[];
  tags: string[];
  anexos?: Anexo[];
  status: StatusTransacao; // Pendente, Efetivada, Cancelada
}

interface Emprestimo {
  id: string;
  descricao: string;
  valorTotal: number;
  taxaJuros: number;
  dataInicio: Date;
  dataFim: Date;
  parcelas: Parcela[];
  contaOrigem?: Conta;
  status: StatusEmprestimo; // Ativo, Quitado, Atrasado
}

interface Parcela {
  id: string;
  numero: number;
  valor: number;
  dataVencimento: Date;
  dataPagamento?: Date;
  status: StatusParcela; // Pendente, Paga, Atrasada
  transacao?: Transacao;
}

interface Meta {
  id: string;
  descricao: string;
  valorAlvo: number;
  valorAtual: number;
  dataInicio: Date;
  dataAlvo: Date;
  categoria?: Categoria;
  transacoes: Transacao[];
}
```

## 6. Fluxos Principais

### Fluxo de Registro de Despesa
1. Usuário seleciona "Nova Despesa"
2. Preenche valor e descrição
3. Seleciona categoria e data
4. Define método de pagamento (conta ou cartão)
5. Adiciona informação de parcelamento (se aplicável)
6. Confirma o registro

### Fluxo de Planejamento Mensal
1. Usuário acessa "Planejamento"
2. Visualiza receitas e despesas previstas para o mês
3. Define limites por categoria
4. Sistema alerta sobre gastos que superam planejamento
5. Usuário ajusta orçamento ou transações

### Fluxo de Gestão de Cartões
1. Usuário cadastra cartão com data de fechamento/vencimento
2. Sistema agrupa despesas de cartão por fatura
3. Alerta sobre aproximação da data de fechamento
4. Gera visão consolidada da fatura atual

## 7. Considerações Técnicas

### Arquitetura
```
App (React + TypeScript)
├── Core
│   ├── Autenticação
│   ├── Sincronização
│   └── Armazenamento Local
├── Módulos
│   ├── Dashboard
│   ├── Transações
│   ├── Contas/Cartões
│   ├── Empréstimos
│   ├── Planejamento
│   └── Relatórios
└── Serviços
    ├── Importação
```

### Padrões de Design
- Repository Pattern para acesso a dados
- MVVM para separação de responsabilidades na UI
- Command Pattern para operações de transação
- Observer Pattern para atualizações em tempo real
- Strategy Pattern para diferentes estratégias de cálculo financeiro

### Considerações de Implementação
- Utilizar Context API para gerenciamento de estado global
- Implementar hooks customizados para lógicas financeiras reutilizáveis
- Adotar testes unitários para regras de negócio críticas
- Usar TypeORM para mapeamento objeto-relacional
- Implementar CI/CD para entregas incrementais

## 8. Próximos Passos

1. Validação dos requisitos com stakeholders
2. Prototipagem das telas principais
3. Desenvolvimento do MVP com funcionalidades core
4. Testes com usuários reais
5. Iterações baseadas em feedback

Este PRD fornece uma base sólida para iniciar o desenvolvimento do aplicativo de controle financeiro pessoal, com foco em uma arquitetura robusta e escalável que segue princípios modernos de desenvolvimento.