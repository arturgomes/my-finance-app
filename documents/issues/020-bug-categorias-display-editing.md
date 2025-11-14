# Issue #020: Bug - Categorias Display and Editing Issues

**Prioridade:** P1 (High)
**Tipo:** Bug
**Estimativa:** 3-4 horas

## Objetivo

Fix categorias section to display all items correctly and enable editing functionality. Currently showing all items as "default" (padrao: true) which prevents editing.

## Descrição do Problema

The categorias section is displaying all categories with the "Padrão" badge, making them non-editable. According to the seed data and business rules:
- **Default categories** (padrao: true) should NOT be editable/deletable
- **Custom categories** (padrao: false) should have Edit/Delete buttons

**Current Behavior:**
- ❌ All categories show "Padrão" badge
- ❌ No Edit/Delete buttons on ANY category
- ❌ Users cannot modify their custom categories
- ❌ Database query or frontend rendering issue

**Expected Behavior:**
- ✅ Default categories (from seed) show "Padrão" badge, no Edit/Delete
- ✅ Custom categories (user-created) show Edit/Delete buttons
- ✅ Users can edit/delete their own categories
- ✅ Default categories are read-only

**Impact:**
- 🔴 **Critical:** Users cannot manage their categories
- 📉 **UX:** Confusing to see all as "default"
- 🐛 **Data Integrity:** May be writing incorrect data to DB

## Root Cause Analysis (QPLAN)

### Potential Causes

#### 1. Database Seed Issue
**File:** [packages/api/src/database/seeds/categorias.seed.ts](../../packages/api/src/database/seeds/categorias.seed.ts)

**Check:**
- All seed categories have `padrao: true`?
- User-created categories defaulting to `padrao: true`?

#### 2. API Response Issue
**Check API endpoint:** `GET /api/categorias`
- Is `padrao` field being returned correctly?
- Is there a serialization issue?

#### 3. Frontend Display Logic
**File:** [packages/web/src/modules/categorias/components/CategoriaList.tsx](../../packages/web/src/modules/categorias/components/CategoriaList.tsx)

**Current Code (Line 33-37):**
```typescript
{categoria.padrao && (
  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md">
    Padrão
  </span>
)}
```

**Check:**
- Is `categoria.padrao` always `true`?
- Type mismatch (`padrao` as string instead of boolean)?

#### 4. Form Default Value Issue
**Check:** When creating a new categoria, is `padrao` defaulting to `true`?

### Investigation Steps
```bash
# 1. Check database directly
mongosh
use my-billings
db.categorias.find({ padrao: false }).count()  # Should be > 0 for custom categories
db.categorias.find({ padrao: true }).count()   # Should be ~8 (seed categories)

# 2. Check API response
curl -H "Authorization: Bearer <token>" http://localhost:3000/api/categorias | jq '.[] | {nome, padrao}'

# 3. Check seed file
cat packages/api/src/database/seeds/categorias.seed.ts | grep "padrao:"
```

## Requisitos Funcionais

### Category Types
1. **Default Categories** (padrao: true)
   - Created by seed
   - Cannot be edited or deleted
   - Display "Padrão" badge
   - Examples: "Alimentação", "Transporte", "Moradia", etc.

2. **Custom Categories** (padrao: false)
   - Created by users
   - Can be edited and deleted
   - No "Padrão" badge
   - Show Edit/Delete buttons

### Display Rules
- **Default Category Display:**
  ```
  ┌─────────────────────────────────┐
  │ 🍔 Alimentação       [Padrão]   │
  │ Despesas com alimentação        │
  │ Criada em: 01/01/2025           │
  └─────────────────────────────────┘
  ```

- **Custom Category Display:**
  ```
  ┌─────────────────────────────────┐
  │ 💻 Freelance         [Editar] [Excluir] │
  │ Receitas de trabalho freelance  │
  │ Criada em: 15/10/2025           │
  └─────────────────────────────────┘
  ```

### API Contract
```typescript
// GET /api/categorias response
type Categoria = {
  _id: string;
  nome: string;
  descricao: string;
  padrao: boolean;        // ← CRITICAL: Must be boolean
  usuarioId?: string;     // null for default categories
  createdAt: Date;
  updatedAt: Date;
};
```

## Cenários de Teste (QUX)

### Happy Path
- ✅ User opens categorias page
- ✅ Sees 8+ default categories with "Padrão" badge
- ✅ Sees their custom categories with Edit/Delete buttons
- ✅ Clicks "Editar" on custom category → modal opens
- ✅ Edits name/description → saves successfully
- ✅ Clicks "Excluir" on custom category → confirmation → deletes
- ✅ Cannot edit/delete default categories

### Edge Cases
- ⚠️ User with 0 custom categories (only default shown)
- ⚠️ User with 50+ custom categories (pagination?)
- ⚠️ Category name with special characters
- ⚠️ Category with very long description (truncate)
- ⚠️ Newly created category appears immediately (cache invalidation)

### Error Conditions
- ❌ All categories showing as "Padrão" (current bug)
- ❌ API returns padrao as string "true"/"false" instead of boolean
- ❌ Database has incorrect padrao values
- ❌ Edit/Delete buttons visible on default categories (security issue)
- ❌ Cannot delete category in use by transactions (show error)

### Security
- 🔒 User can only edit/delete their own custom categories
- 🔒 Cannot modify default categories via API
- 🔒 Cannot delete categories with associated transactions

## Implementação (QCODE)

### Step 1: Verify Database Schema
```typescript
// packages/api/src/models/categoria.model.ts

const categoriaSchema = new Schema({
  nome: { type: String, required: true },
  descricao: { type: String, required: true },
  padrao: { type: Boolean, default: false },  // ← Check this default
  usuarioId: { type: Schema.Types.ObjectId, ref: 'Usuario' },
  // ...
});
```

**Fix if needed:**
- Ensure `padrao` is **Boolean**, not String
- Default should be `false` for user-created categories

### Step 2: Verify Seed Data
```typescript
// packages/api/src/database/seeds/categorias.seed.ts

const categoriasDefault = [
  { nome: 'Alimentação', descricao: '...', padrao: true },  // ← Should be true
  { nome: 'Transporte', descricao: '...', padrao: true },
  // ...
];

// User-created categories should have padrao: false
const novaCategoria = {
  nome: 'Freelance',
  descricao: 'Receitas de trabalho freelance',
  padrao: false,  // ← Explicit false
  usuarioId: userId,
};
```

### Step 3: Verify API Serialization
```typescript
// packages/api/src/routes/categoria.routes.ts

fastify.get('/categorias', async (request, reply) => {
  const categorias = await CategoriaModel.find({ usuarioId: request.user.id });

  // Ensure padrao is boolean in response
  return categorias.map((cat) => ({
    _id: cat._id.toString(),
    nome: cat.nome,
    descricao: cat.descricao,
    padrao: Boolean(cat.padrao),  // ← Explicit boolean cast
    usuarioId: cat.usuarioId?.toString(),
    createdAt: cat.createdAt,
    updatedAt: cat.updatedAt,
  }));
});
```

### Step 4: Fix Frontend Type Safety
```typescript
// packages/shared/src/types/categoria.types.ts

export type Categoria = {
  _id: string;
  nome: string;
  descricao: string;
  padrao: boolean;  // ← Type as boolean, not any
  usuarioId?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

### Step 5: Verify CategoriaList Component
```typescript
// packages/web/src/modules/categorias/components/CategoriaList.tsx

export const CategoriaList = ({ categorias, onEdit, onDelete }: Props) => {
  return (
    <div className="space-y-4">
      {categorias.map((categoria) => (
        <div key={categoria._id} className="border rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{categoria.nome}</h3>
                {categoria.padrao && (  // ← Should work if padrao is boolean
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-md">
                    Padrão
                  </span>
                )}
              </div>
              <p className="text-gray-600 text-sm mt-1">{categoria.descricao}</p>
            </div>

            {!categoria.padrao && (  // ← Show buttons only for custom categories
              <div className="flex gap-2 ml-4">
                <Button variant="ghost" onClick={() => onEdit(categoria)}>
                  Editar
                </Button>
                <Button variant="danger" onClick={() => onDelete(categoria._id)}>
                  Excluir
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
```

### Step 6: Fix Create Category Form
```typescript
// packages/web/src/modules/categorias/components/CategoriaForm.tsx

const handleSubmit = (data: CategoriaFormData) => {
  createCategoria({
    nome: data.nome,
    descricao: data.descricao,
    padrao: false,  // ← Explicit false for user-created categories
  });
};
```

## Arquivos a Investigar/Modificar

```
packages/api/src/
  models/
    categoria.model.ts                    # Verify schema (padrao: Boolean)
  database/seeds/
    categorias.seed.ts                    # Verify seed data (padrao: true)
  routes/
    categoria.routes.ts                   # Verify API serialization
  services/
    categoria.service.ts                  # Check create logic

packages/shared/src/types/
  categoria.types.ts                      # Ensure padrao: boolean

packages/web/src/modules/categorias/components/
  CategoriaList.tsx                       # Verify display logic
  CategoriaForm.tsx                       # Check default values
```

## Critérios de Aceitação

1. ✅ Default categories show "Padrão" badge, no Edit/Delete
2. ✅ Custom categories show Edit/Delete buttons
3. ✅ Can edit custom category successfully
4. ✅ Can delete custom category successfully
5. ✅ Cannot edit/delete default categories
6. ✅ API returns correct `padrao` boolean values
7. ✅ Database has correct `padrao` values
8. ✅ TypeScript types enforce boolean (not any)
9. ✅ No console errors or type warnings

## Testes (QCHECK)

### Database Verification
```bash
# Connect to MongoDB
mongosh my-billings

# Check default categories (should be 8)
db.categorias.find({ padrao: true }).count()

# Check custom categories
db.categorias.find({ padrao: false, usuarioId: { $exists: true } })

# Check for incorrect string values
db.categorias.find({ padrao: { $type: "string" } })  # Should be 0
```

### API Testing
```bash
# Test GET /api/categorias
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/api/categorias | \
  jq '.[] | {nome, padrao, type: (.padrao | type)}'

# Expected output:
# { "nome": "Alimentação", "padrao": true, "type": "boolean" }
# { "nome": "Freelance", "padrao": false, "type": "boolean" }
```

### Frontend Testing
- [ ] Open `/categorias` page
- [ ] Verify default categories have "Padrão" badge
- [ ] Verify custom categories have Edit/Delete buttons
- [ ] Click "Editar" → modal opens → edit → save
- [ ] Verify changes reflected immediately
- [ ] Click "Excluir" → confirmation → delete
- [ ] Verify category removed from list
- [ ] Create new category → verify `padrao: false`

### Edge Case Testing
- [ ] Try to edit default category via API (should return 403)
- [ ] Try to delete category in use (should return 400 with error)
- [ ] Verify TypeScript catches incorrect padrao type

## Dependências

- #002 (Modelo de Dados) - Categoria schema
- Database seeds

## Referências

- [categoria.model.ts](../../packages/api/src/models/categoria.model.ts)
- [categorias.seed.ts](../../packages/api/src/database/seeds/categorias.seed.ts)
- [CategoriaList.tsx](../../packages/web/src/modules/categorias/components/CategoriaList.tsx)
- [CLAUDE.md](../../CLAUDE.md) - C-5 (Type Safety), C-15 (Null Safety)

---

## Status

**Status:** 🔴 TO DO - Critical Bug
**Prioridade:** P1 - High (Blocks category management)
**Tempo Estimado:** 3-4 hours
**Root Cause:** Likely database or API serialization issue
**Next Steps:**
1. Check MongoDB database directly
2. Verify API response
3. Fix schema/seed/serialization as needed
