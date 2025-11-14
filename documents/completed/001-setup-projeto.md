# Issue #001: Setup Inicial do Projeto

**Prioridade:** P0 (Bloqueante)
**Tipo:** Infraestrutura
**Estimativa:** 3-5 dias

## Objetivo

Configurar a estrutura base do projeto com React, TypeScript, e ferramentas de desenvolvimento.

## Requisitos Técnicos

### Stack Principal
- React com TypeScript
- Configuração de lint (Biome)
- Configuração de testes (Vitest)
- Configuração do banco de dados local (SQLite com TypeORM)
- Configuração de navegação (React Navigation)

### Estrutura de Pastas
```
src/
├── core/
│   ├── auth/
│   ├── sync/
│   └── storage/
├── modules/
│   ├── dashboard/
│   ├── transactions/
│   ├── accounts/
│   ├── loans/
│   ├── planning/
│   └── reports/
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── types/
│   └── utils/
└── services/
```

## Cenários de Teste

### Happy Path
- ✅ Projeto inicializa sem erros
- ✅ TypeScript compila sem erros
- ✅ Linter passa sem warnings
- ✅ App roda em iOS e Android

### Edge Cases
- ⚠️ Instalação em diferentes versões do Node (16+, 18+, 20+)
- ⚠️ Instalação em diferentes SOs (macOS, Windows, Linux)
- ⚠️ Build de produção funcional

### Error Conditions
- ❌ Dependências faltando
- ❌ Versões incompatíveis
- ❌ Permissões de arquivo

### Performance
- 📊 Build inicial < 3min
- 📊 Hot reload < 2s

## Critérios de Aceitação

1. Projeto compila sem erros TypeScript
2. `biome check --apply .` passa sem erros
3. Estrutura de pastas criada
5. README com instruções de setup

## Dependências

Nenhuma

## Referências

- [PRD.md](../../PRD.md) - Seção 4 (Requisitos Não-Funcionais) e 7 (Considerações Técnicas)
