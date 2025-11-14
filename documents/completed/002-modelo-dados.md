# Issue #002: Implementação do Modelo de Dados

**Prioridade:** P0 (Bloqueante)
**Tipo:** Backend/Database
**Estimativa:** 5-8 dias

## Objetivo

Implementar os schemas MongoDB com Mongoose seguindo a modelagem definida no PRD.

## Requisitos Técnicos

### Schemas Base (TDD)
1. **Usuario** - Dados do usuário e configurações
2. **Conta** - Contas bancárias
3. **Cartao** - Cartões de crédito
4. **Categoria** - Categorias de transações
5. **Transacao** - Receitas e despesas
6. **Emprestimo** - Empréstimos e financiamentos
7. **Parcela** - Parcelas de transações/empréstimos
8. **Meta** - Metas financeiras

### Branded Types (C-5)
```typescript
import type { Types } from 'mongoose';

type UsuarioId = Types.ObjectId & { readonly __brand: 'UsuarioId' };
type ContaId = Types.ObjectId & { readonly __brand: 'ContaId' };
type CartaoId = Types.ObjectId & { readonly __brand: 'CartaoId' };
type CategoriaId = Types.ObjectId & { readonly __brand: 'CategoriaId' };
type TransacaoId = Types.ObjectId & { readonly __brand: 'TransacaoId' };
type EmprestimoId = Types.ObjectId & { readonly __brand: 'EmprestimoId' };
type ParcelaId = Types.ObjectId & { readonly __brand: 'ParcelaId' };
type MetaId = Types.ObjectId & { readonly __brand: 'MetaId' };
```

### Schema Design
- Usar referências (`ref`) para relacionamentos entre documentos
- Implementar validações com Mongoose validators
- Adicionar indexes para queries frequentes
- Usar subdocumentos quando apropriado (embedded vs referenced)
- Definir timestamps automáticos (`createdAt`, `updatedAt`)

### Seeds e Dados Iniciais
- Script de seed para categorias padrão
- Dados de teste para desenvolvimento
- Função idempotente (pode rodar múltiplas vezes)

## Cenários de Teste

### Happy Path
- ✅ Criar todos os schemas com dados válidos
- ✅ Relacionamentos (refs) funcionam corretamente
- ✅ Queries básicas retornam dados esperados
- ✅ Validators do Mongoose funcionam
- ✅ Seeds populam categorias padrão
- ✅ Indexes são criados automaticamente

### Edge Cases
- ⚠️ Usuário com 0 contas/cartões (arrays vazios)
- ⚠️ Transação sem categoria (deve falhar - required)
- ⚠️ Cartão com diaFechamento > 31 (deve falhar - validator)
- ⚠️ Empréstimo com 0 parcelas (deve falhar - min validator)
- ⚠️ Valor negativo em campos monetários (validator)
- ⚠️ Datas de vencimento no passado (business logic)
- ⚠️ Limite de cartão = 0 (validator)
- ⚠️ ObjectId inválido em referências

### Error Conditions
- ❌ Criar documento com dados inválidos (schema validation)
- ❌ Deletar conta com transações vinculadas (cascade ou prevent)
- ❌ Referenciar ObjectId inexistente
- ❌ Violar constraints de required
- ❌ Tipos incompatíveis (Mongoose cast error)
- ❌ Violação de unique indexes

### Performance
- 📊 Insert de 1000 transações < 2s
- 📊 Query de transações do mês com index < 500ms
- 📊 Aggregate pipeline de saldos < 300ms
- 📊 Populate de refs < 200ms para queries simples

### Security
- 🔒 IDs são ObjectIds do MongoDB (não sequenciais)
- 🔒 Campos sensíveis marcados como `select: false`
- 🔒 Validação de tipos em runtime via Mongoose
- 🔒 Sanitização de inputs antes de queries

## Estrutura de Implementação

### Organização de Arquivos
```
packages/api/src/
├── models/
│   ├── usuario.model.ts       # Schema + Model
│   ├── conta.model.ts
│   ├── cartao.model.ts
│   ├── categoria.model.ts
│   ├── transacao.model.ts
│   ├── emprestimo.model.ts
│   ├── parcela.model.ts
│   └── meta.model.ts
├── models/types/
│   └── branded-ids.ts         # Branded types
├── database/
│   ├── mongodb.ts             # Connection (already exists)
│   └── seeds/
│       └── categorias.seed.ts # Seed data
└── models/__tests__/
    ├── usuario.model.spec.ts  # Unit tests
    ├── conta.model.spec.ts
    └── ...
```

### Exemplo de Schema com Mongoose
```typescript
import { Schema, model, type Document, type Types } from 'mongoose';

interface IContaDocument extends Document {
  _id: ContaId;
  descricao: string;
  tipoConta: 'corrente' | 'poupanca' | 'investimento';
  saldoAtual: number;
  instituicao: string;
  cor: string;
  usuarioId: UsuarioId;
  ativa: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const contaSchema = new Schema<IContaDocument>(
  {
    descricao: { type: String, required: true, trim: true },
    tipoConta: {
      type: String,
      required: true,
      enum: ['corrente', 'poupanca', 'investimento']
    },
    saldoAtual: { type: Number, required: true, default: 0 },
    instituicao: { type: String, required: true, trim: true },
    cor: { type: String, required: true, match: /^#[0-9A-F]{6}$/i },
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
      index: true
    },
    ativa: { type: Boolean, default: true }
  },
  {
    timestamps: true,
    collection: 'contas'
  }
);

// Indexes
contaSchema.index({ usuarioId: 1, ativa: 1 });

export const ContaModel = model<IContaDocument>('Conta', contaSchema);
```

## Critérios de Aceitação

1. Todos os schemas implementados com Mongoose
2. Branded types para todos os IDs (ObjectId)
3. Testes unitários para cada schema (>80% coverage)
4. Seeds para categorias padrão implementado
5. Indexes criados para queries principais
6. Validações de domínio com Mongoose validators
7. Tipos TypeScript sincronizados com schemas
8. Documentação inline (JSDoc) para schemas complexos

## Dependências

- #001 (Setup Projeto)
- MongoDB connection já configurado

## Referências

- [PRD.md](../../PRD.md) - Seção 5 (Modelagem de Dados)
- [CLAUDE.md](../../CLAUDE.md) - C-5 (Branded Types), T-1 a T-12 (Testing)
- [Mongoose Docs](https://mongoosejs.com/docs/guide.html) - Schema, Validation, Refs
