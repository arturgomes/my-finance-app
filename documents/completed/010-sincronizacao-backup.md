# Issue #010: Sincronização e Backup

**Prioridade:** P1 (MVP Extended)
**Tipo:** Infraestrutura
**Estimativa:** 8-10 dias

## Objetivo

Implementar sistema de backup automático e sincronização de dados (preparação para futuro multi-device).

## Requisitos Funcionais

### Backup Local
- Backup automático diário
- Backup manual sob demanda
- Armazenamento em local seguro do device
- Rotação de backups (manter últimos 7)
- Restauração de backup

### Backup na Nuvem (Opcional)
- Upload criptografado para cloud (iCloud/Google Drive)
- Sincronização automática
- Versionamento de backups
- Restauração de qualquer versão

### Sincronização Offline-First
- Fila de operações offline
- Sincronização automática ao reconectar
- Resolução de conflitos
- Indicador de status de sync

## Cenários de Teste

### Happy Path - Backup Local
- ✅ Backup automático executado diariamente
- ✅ Backup manual criado com sucesso
- ✅ Restauração de backup funciona
- ✅ Rotação mantém últimos 7 backups
- ✅ Backup mais antigo deletado automaticamente

### Happy Path - Sincronização
- ✅ Operação offline adicionada à fila
- ✅ Fila sincronizada ao reconectar
- ✅ Indicador de sync atualizado
- ✅ Dados consistentes após sync

### Edge Cases
- ⚠️ Backup de banco com 10k+ transações
- ⚠️ Backup de 100MB+
- ⚠️ Restauração com app em uso
- ⚠️ Fila com 100+ operações offline
- ⚠️ Conflito: mesmo registro editado em 2 devices
- ⚠️ Espaço em disco insuficiente
- ⚠️ Permissões de arquivo negadas
- ⚠️ Conexão intermitente durante sync

### Error Conditions
- ❌ Falha ao criar backup (sem espaço)
- ❌ Backup corrompido
- ❌ Restauração de backup incompatível (versão antiga)
- ❌ Falha de upload na nuvem
- ❌ Timeout durante sincronização
- ❌ Conflito irreconciliável

### Performance
- 📊 Backup de 1k transações < 2s
- 📊 Restauração < 3s
- 📊 Sincronização de 100 ops < 5s
- 📊 Detecção de conflitos < 1s
- 📊 Upload para nuvem < 10s

### Security
- 🔒 Backup criptografado (AES-256)
- 🔒 Upload criptografado end-to-end
- 🔒 Nenhum dado em plain text
- 🔒 Autenticação antes de restaurar

## Implementação (TDD)

### 1. Backup Service
```typescript
// src/core/sync/backup.service.ts

type Backup = {
  id: BackupId;
  data: Date;
  tamanho: number;
  versaoApp: string;
  hash: string;
  localPath: string;
  cloudPath?: string;
};

type RestoreResult = {
  sucesso: boolean;
  registrosRestaurados: number;
  erros?: string[];
};

function criarBackup(): Promise<Backup>;
function agendarBackupAutomatico(hora: number): void;
function listarBackups(): Promise<Backup[]>;
function restaurarBackup(backupId: BackupId): Promise<RestoreResult>;
function deletarBackupsAntigos(manter: number): Promise<void>;
function verificarIntegridade(backupId: BackupId): Promise<boolean>;
```

### 2. Cloud Sync Service
```typescript
// src/core/sync/cloud.service.ts

type CloudProvider = 'icloud' | 'google-drive';

function uploadBackup(backup: Backup, provider: CloudProvider): Promise<string>;
function downloadBackup(cloudPath: string, provider: CloudProvider): Promise<Backup>;
function listarBackupsNuvem(provider: CloudProvider): Promise<Backup[]>;
function deletarBackupNuvem(cloudPath: string, provider: CloudProvider): Promise<void>;
```

### 3. Offline Queue
```typescript
// src/core/sync/offline-queue.service.ts

type OperacaoOffline = {
  id: string;
  tipo: 'create' | 'update' | 'delete';
  entidade: string; // 'transacao', 'conta', etc
  dados: any;
  timestamp: Date;
  tentativas: number;
};

type SyncResult = {
  sucesso: number;
  falhas: number;
  conflitos: number;
};

function adicionarOperacao(op: Omit<OperacaoOffline, 'id' | 'timestamp'>): Promise<void>;
function getFilaOperacoes(): Promise<OperacaoOffline[]>;
function sincronizar(): Promise<SyncResult>;
function limparFila(): Promise<void>;
function reprocessarFalhas(): Promise<void>;
```

### 4. Conflict Resolution
```typescript
// src/core/sync/conflict-resolver.ts

type Conflito = {
  entidade: string;
  id: string;
  versaoLocal: any;
  versaoRemota: any;
  timestamp: Date;
};

type ResolucaoConflito = 'local' | 'remota' | 'merge' | 'manual';

function detectarConflitos(
  operacoesLocais: OperacaoOffline[],
  dadosRemotos: any[]
): Conflito[];

function resolverConflito(
  conflito: Conflito,
  estrategia: ResolucaoConflito
): any;

function mergeData(local: any, remoto: any): any;
```

### 5. Sync Status
```typescript
// src/core/sync/sync-status.service.ts

type SyncStatus = {
  ultimaSync: Date | null;
  sincronizando: boolean;
  operacoesPendentes: number;
  erros: string[];
};

function getStatus(): Promise<SyncStatus>;
function atualizarStatus(status: Partial<SyncStatus>): Promise<void>;
function observarStatus(callback: (status: SyncStatus) => void): () => void;
```

## Critérios de Aceitação

1. Backup automático diário funcional
2. Backup manual funcional
3. Restauração de backup funcional
4. Rotação de backups implementada
5. Fila de operações offline funcional
6. Sincronização automática ao reconectar
7. Indicador de status de sync na UI
8. Detecção de conflitos implementada
9. Backup criptografado (AES-256)
10. Testes unitários (>85% coverage)
11. Testes de integração para sync
12. Performance dentro dos requisitos

## Dependências

- #002 (Modelo de Dados)
- #003 (Autenticação - criptografia)

## Notas Técnicas

### Estratégia de Backup
- SQLite: usar `.backup()` nativo
- Criptografar arquivo resultante
- Compressão opcional (gzip)

### Estratégia de Sync
- Timestamp-based conflict detection
- Last-write-wins como padrão
- Possibilidade de merge manual

### Considerações Futuras
- GraphQL subscriptions para sync em tempo real
- Websockets para notificações de mudanças
- CRDT para resolução automática de conflitos

## Referências

- [PRD.md](../../PRD.md) - Seção 4 (Requisitos Não-Funcionais - Performance, Segurança)
- [CLAUDE.md](../../CLAUDE.md) - C-1 (TDD), D-3 (Transactions), C-15 (Null Safety)
