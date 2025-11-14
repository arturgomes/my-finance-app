# Issues - App de Controle Financeiro

Este diretório contém as issues detalhadas para o desenvolvimento do app de controle financeiro pessoal.

## Estrutura de Prioridades

### P0 - MVP Core (Bloqueantes)
Issues essenciais para o funcionamento básico do app.

- **#001** - Setup Inicial do Projeto
- **#002** - Implementação do Modelo de Dados
- **#003** - Autenticação e Segurança
- **#004** - Gestão de Transações (CRUD)
- **#005** - Gestão de Contas e Cartões
- **#007** - Dashboard e Resumo Financeiro

### P1 - MVP Extended
Features importantes para completar a experiência MVP.

- **#006** - Gestão de Empréstimos e Financiamentos
- **#008** - Planejamento e Orçamento
- **#010** - Sincronização e Backup

### P2 - Post-MVP
Features avançadas para após o lançamento inicial.

- **#009** - Relatórios e Análises

## Roadmap Sugerido

### Sprint 1 (2-3 semanas)
1. #001 - Setup Inicial
2. #002 - Modelo de Dados
3. #003 - Autenticação

### Sprint 2 (2-3 semanas)
4. #005 - Contas e Cartões
5. #004 - Transações (início)

### Sprint 3 (2-3 semanas)
6. #004 - Transações (conclusão)
7. #007 - Dashboard (início)

### Sprint 4 (2-3 semanas)
8. #007 - Dashboard (conclusão)
9. #010 - Backup
10. Testes de integração e bug fixes

**MVP Release** 🚀

### Sprint 5 (2-3 semanas)
11. #006 - Empréstimos
12. #008 - Planejamento

### Sprint 6+ (contínuo)
13. #009 - Relatórios
14. Melhorias e novas features

## Metodologia

Todas as issues seguem as diretrizes do [CLAUDE.md](../CLAUDE.md):

### Desenvolvimento
- **TDD obrigatório** (C-1)
- Branded types para IDs (C-5)
- Pure functions preferidas (C-3)
- Early returns (C-9)
- Complexidade ≤10 (C-11)

### Testes
- Colocação de testes (T-1)
- Testes unitários + integração (T-2, T-3)
- Parameterização de inputs (T-5)
- Property-based testing quando aplicável (T-11)

### Qualidade
- Biome para linting/formatting (G-1)
- Todos os checks passam antes de commit (G-2)
- Conventional Commits (GH-1)

## QUX Framework

Cada issue inclui cenários de teste abrangentes seguindo QUX:

1. **Happy Path** - Fluxos principais funcionando
2. **Edge Cases** - Casos extremos e limites
3. **Error Conditions** - Tratamento de erros
4. **Performance** - Requisitos de velocidade
5. **Security** - Considerações de segurança (quando aplicável)
6. **UX Considerations** - Melhorias de experiência

## Como Usar

1. Leia o [PRD.md](../PRD.md) para contexto geral
2. Leia o [CLAUDE.md](../CLAUDE.md) para padrões de código
3. Escolha uma issue seguindo as prioridades
4. Implemente seguindo TDD e os cenários de teste
5. Execute todos os checks antes de commit

## Estimativas

Estimativas são baseadas em um desenvolvedor trabalhando em tempo integral:

- **Dia** = 6-8 horas de desenvolvimento efetivo
- Inclui: codificação, testes, documentação, code review
- Não inclui: meetings, planejamento, imprevistos

Adicione buffer de 20-30% para conta de imprevistos.

## Dependências

O grafo de dependências está documentado em cada issue. Em geral:

```
#001 Setup
  ↓
#002 Modelo de Dados
  ↓
#003 Autenticação
  ↓
#004 Transações ←→ #005 Contas/Cartões ←→ #006 Empréstimos
  ↓                      ↓                      ↓
#007 Dashboard ←─────────┴──────────────────────┘
  ↓
#008 Planejamento
  ↓
#009 Relatórios

#010 Backup (paralelo a partir de #003)
```

## Notas

- Todas as issues estão alinhadas com os requisitos do PRD
- Cada issue pode ser quebrada em sub-tasks menores se necessário
- Prioridades podem ser ajustadas conforme feedback de stakeholders
- Testes de aceitação devem ser executados ao final de cada issue
