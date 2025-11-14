# Guia do Usuário: Importação de Dados via JSON

## Visão Geral

O sistema de importação permite que você importe dados financeiros em massa através de arquivos JSON. Este recurso é ideal para:
- Migração de outras ferramentas financeiras
- Importação de extratos bancários
- Importação de faturas de cartão de crédito
- Carga inicial de dados históricos

## Tipos de Importação Suportados

### 1. Faturas de Cartão de Crédito
### 2. Extratos Bancários
### 3. Boletos

## Guia Rápido

### Passo 1: Preparar seu arquivo JSON
- Formato: `.json`
- Tamanho máximo: 10MB
- Máximo de transações: 50.000 por arquivo

### Passo 2: Validar o formato
Use os exemplos abaixo como referência para estruturar seus dados.

### Passo 3: Fazer upload
1. Acesse **Importação** no menu lateral
2. Selecione o tipo de importação
3. Arraste o arquivo ou clique para selecionar
4. Aguarde o processamento

### Passo 4: Revisar o resultado
Após a importação, você verá um resumo com:
- Total de registros importados
- Registros duplicados (ignorados)
- Erros encontrados
- Estatísticas de categorização

---

## Formato 1: Fatura de Cartão de Crédito

### Estrutura Básica

```json
{
  "cartao": {
    "bandeira": "visa",
    "ultimosDigitos": "1234",
    "nome": "Cartão Nubank",
    "limite": 5000.00,
    "diaVencimento": 10,
    "diaFechamento": 5
  },
  "fatura": {
    "mes": 1,
    "ano": 2025,
    "dataVencimento": "2025-02-10",
    "valorTotal": 1523.50
  },
  "transacoes": [
    {
      "data": "2025-01-05",
      "descricao": "UBER *TRIP",
      "valor": 25.50,
      "estabelecimento": "UBER"
    },
    {
      "data": "2025-01-07",
      "descricao": "IFOOD *PEDIDO",
      "valor": 45.00,
      "categoria": "Alimentação"
    }
  ]
}
```

### Campos Obrigatórios

#### Cartão
- `bandeira`: "visa", "mastercard", "elo", "amex", "hipercard", "outro"
- `ultimosDigitos`: 4 dígitos (ex: "1234")

#### Transações
- `data`: Data no formato ISO (YYYY-MM-DD)
- `descricao`: Descrição da transação (mínimo 2 caracteres)
- `valor`: Valor em reais (sempre positivo para compras)

### Campos Opcionais

#### Cartão
- `nome`: Nome do cartão (ex: "Cartão Nubank")
- `limite`: Limite total do cartão
- `diaVencimento`: Dia do mês (1-31)
- `diaFechamento`: Dia do mês (1-31)

#### Fatura
Seção opcional. Se não informada, as transações são importadas sem vínculo com uma fatura específica.
- `mes`: Mês da fatura (1-12)
- `ano`: Ano da fatura (ex: 2025)
- `dataVencimento`: Data de vencimento (ISO)
- `valorTotal`: Valor total da fatura

#### Transações
- `categoria`: Nome da categoria (se não informada, será categorizada automaticamente)
- `estabelecimento`: Nome do estabelecimento
- `parcelada`: `true` se for compra parcelada
- `numeroParcelas`: Número de parcelas (obrigatório se `parcelada: true`)
- `parcelaAtual`: Número da parcela atual (padrão: 1)

### Compras Parceladas

Para importar uma compra parcelada:

```json
{
  "data": "2025-01-10",
  "descricao": "NOTEBOOK DELL",
  "valor": 3600.00,
  "parcelada": true,
  "numeroParcelas": 12,
  "parcelaAtual": 1
}
```

**Como funciona:**
- A primeira parcela cria a transação principal
- As parcelas restantes (2/12, 3/12, ..., 12/12) são criadas automaticamente
- Cada parcela tem sua data de vencimento calculada (incremento mensal)
- O valor é dividido igualmente (resto vai para a primeira parcela)

### Categorização Automática

Se você não informar a categoria, o sistema tentará categorizar automaticamente usando:

1. **Regras personalizadas** (se você tiver criado)
2. **Padrões do sistema** (ex: "UBER" → "Transporte")
3. **Categoria "Outros"** (se nenhuma regra corresponder)

#### Exemplos de Padrões do Sistema
- UBER, 99, LYFT → Transporte
- IFOOD, RAPPI, UBER EATS → Alimentação
- NETFLIX, SPOTIFY, YOUTUBE → Entretenimento
- FARMACIA, DROGARIA → Saúde
- POSTO, SHELL, IPIRANGA → Combustível

---

## Formato 2: Extrato Bancário

### Estrutura Básica

```json
{
  "conta": {
    "banco": "Nubank",
    "numeroConta": "12345-6",
    "agencia": "0001",
    "tipo": "corrente",
    "nome": "Conta Corrente Nubank"
  },
  "extrato": {
    "dataInicio": "2025-01-01",
    "dataFim": "2025-01-31",
    "saldoInicial": 1000.00,
    "saldoFinal": 1520.00
  },
  "transacoes": [
    {
      "data": "2025-01-05",
      "descricao": "Salário - Empresa XYZ",
      "valor": 5000.00,
      "tipo": "receita"
    },
    {
      "data": "2025-01-10",
      "descricao": "Pagamento Cartão de Crédito",
      "valor": -1500.00,
      "tipo": "despesa"
    },
    {
      "data": "2025-01-15",
      "descricao": "PIX para João Silva",
      "valor": -250.00,
      "tipo": "transferencia"
    }
  ]
}
```

### Campos Obrigatórios

#### Conta
- `banco`: Nome do banco (ex: "Nubank", "Itaú")
- `numeroConta`: Número da conta (ex: "12345-6")
- `tipo`: "corrente", "poupanca", "investimento", "dinheiro", "outro"

#### Extrato
- `dataInicio`: Data de início do período (ISO)
- `dataFim`: Data de fim do período (ISO)
- `saldoInicial`: Saldo no início do período
- `saldoFinal`: Saldo no fim do período

#### Transações
- `data`: Data da transação (ISO)
- `descricao`: Descrição da transação
- `valor`: Valor (negativo para débitos, positivo para créditos)
- `tipo`: "receita", "despesa", "transferencia"

### Campos Opcionais

#### Conta
- `agencia`: Número da agência
- `nome`: Nome da conta

#### Transações
- `categoria`: Nome da categoria (categorização automática se não informada)

### Importante: Conciliação de Saldo

O sistema verifica se o saldo calculado corresponde ao saldo final:

```
Saldo Calculado = Saldo Inicial + Σ(valores das transações)
```

Se houver diferença, você será alertado no resumo da importação, mas a importação será concluída.

---

## Formato 3: Boletos

### Estrutura Básica

```json
{
  "boletos": [
    {
      "codigoBarras": "34191.79001 01043.510047 91020.150008 1 96610000001234",
      "valor": 150.00,
      "dataVencimento": "2025-02-10",
      "descricao": "Conta de Luz - Janeiro/2025",
      "tipo": "luz",
      "beneficiario": "CEMIG"
    },
    {
      "codigoBarras": "23793.38128 60000.013506 10020.700128 4 98730000005000",
      "valor": 50.00,
      "dataVencimento": "2025-02-15",
      "descricao": "Conta de Água",
      "tipo": "agua",
      "dataPagamento": "2025-02-14",
      "contaPagamento": "12345-6"
    }
  ]
}
```

### Campos Obrigatórios

- `codigoBarras`: Código de barras do boleto (47-48 dígitos)
- `valor`: Valor do boleto
- `dataVencimento`: Data de vencimento (ISO)
- `descricao`: Descrição do boleto

### Campos Opcionais

- `tipo`: "agua", "luz", "gas", "internet", "telefone", "condominio", "iptu", "aluguel", "outros" (padrão: "outros")
- `beneficiario`: Nome do beneficiário
- `dataPagamento`: Data do pagamento (ISO) - se já pago
- `contaPagamento`: Número da conta usada para pagamento (deve existir)

### Boletos Pagos vs Não Pagos

#### Boleto Não Pago
```json
{
  "codigoBarras": "...",
  "valor": 150.00,
  "dataVencimento": "2025-02-10",
  "descricao": "Conta de Luz"
}
```
**Resultado:** Boleto criado com status "pendente"

#### Boleto Pago
```json
{
  "codigoBarras": "...",
  "valor": 150.00,
  "dataVencimento": "2025-02-10",
  "descricao": "Conta de Luz",
  "dataPagamento": "2025-02-08",
  "contaPagamento": "12345-6"
}
```
**Resultado:**
- Boleto criado com status "pago"
- Transação de despesa criada automaticamente
- Saldo da conta atualizado

---

## Regras de Categorização Personalizadas

Você pode criar suas próprias regras de categorização para que as transações sejam classificadas de acordo com suas preferências.

### Como Criar uma Regra

1. Acesse **Importação** → aba **Regras Personalizadas**
2. Clique em **Nova Regra**
3. Preencha:
   - **Padrão**: Texto a procurar (ex: "UBER")
   - **Categoria**: Categoria desejada
   - **Tipo de Correspondência**: Contém / Exato / Regex
   - **Prioridade**: Número (maior = maior prioridade)
   - **Observações**: Notas sobre a regra

### Tipos de Correspondência

#### 1. Contém (padrão)
Procura o padrão em qualquer parte da descrição.

**Exemplo:**
- Padrão: `UBER`
- Corresponde a: "UBER *TRIP", "UBER EATS", "UBER99"
- NÃO corresponde a: "99 TAXI"

#### 2. Exato
Corresponde apenas se a descrição for exatamente igual (case-insensitive).

**Exemplo:**
- Padrão: `Netflix`
- Corresponde a: "netflix", "NETFLIX"
- NÃO corresponde a: "Netflix Brasil", "NETFLIX PREMIUM"

#### 3. Regex
Use expressões regulares para padrões complexos.

**Exemplo:**
- Padrão: `^(IFOOD|RAPPI|UBER\s*EATS)`
- Corresponde a: "IFOOD PEDIDO", "RAPPI ENTREGA", "UBER EATS"
- NÃO corresponde a: "UBER TRIP", "99FOOD"

### Prioridade das Regras

Quando múltiplas regras correspondem à mesma transação, o sistema usa:

1. **Maior prioridade** (número definido por você)
2. **Padrão mais específico** (mais longo)
3. **Regra mais recente** (criada por último)

**Exemplo:**
```
Regra 1: "UBER" → Transporte (prioridade: 0)
Regra 2: "UBER EATS" → Alimentação (prioridade: 0)
Transação: "UBER EATS DELIVERY"
Resultado: Alimentação (padrão mais específico)
```

### Limites

- Máximo de **100 regras** por usuário
- Não é possível criar regras duplicadas (mesmo padrão)
- Regras inativas não são usadas na categorização

---

## Detecção de Duplicatas

O sistema detecta automaticamente transações duplicadas usando um hash baseado em:
- Data da transação
- Valor
- Descrição

**Como funciona:**
1. Quando você importa um arquivo, o sistema calcula o hash de cada transação
2. Compara com transações já existentes do mesmo usuário
3. Transações duplicadas são **ignoradas** (não importadas)
4. O resumo mostra quantas duplicatas foram encontradas

**Exemplo de Resumo:**
```
✅ 15 transações importadas
⚠️ 5 duplicatas ignoradas
❌ 2 erros encontrados
```

---

## Tratamento de Erros

### Erros de Validação

Se o seu arquivo contiver erros, você receberá um relatório detalhado:

```json
{
  "linha": 5,
  "campo": "transacoes[2].valor",
  "valor": "-25.50",
  "erro": "Valor deve ser positivo para compras no cartão"
}
```

### Tipos Comuns de Erro

1. **Formato de data inválido**
   - ❌ "01/01/2025"
   - ✅ "2025-01-01"

2. **Valor negativo em cartão**
   - ❌ `"valor": -100.00`
   - ✅ `"valor": 100.00`

3. **Bandeira inválida**
   - ❌ `"bandeira": "nubank"`
   - ✅ `"bandeira": "mastercard"`

4. **Compra parcelada sem numeroParcelas**
   - ❌ `"parcelada": true`
   - ✅ `"parcelada": true, "numeroParcelas": 12`

5. **Descrição muito curta**
   - ❌ `"descricao": "A"`
   - ✅ `"descricao": "Compra no estabelecimento"`

### Importação Parcial

Se algumas transações falharem, as válidas serão importadas e você receberá um relatório com os erros.

---

## Limites e Restrições

| Limite | Valor |
|--------|-------|
| Tamanho máximo do arquivo | 10 MB |
| Máximo de transações por arquivo | 50.000 |
| Máximo de regras personalizadas | 100 |
| Profundidade máxima do JSON | 10 níveis |
| Taxa de upload | 5 uploads/minuto |

---

## Perguntas Frequentes

### 1. Posso importar CSV ou Excel?
Não. Atualmente apenas JSON é suportado. Você pode converter CSV para JSON usando ferramentas online.

### 2. O que acontece se eu importar o mesmo arquivo duas vezes?
As transações duplicadas serão detectadas e ignoradas automaticamente.

### 3. Posso desfazer uma importação?
Não há função de desfazer. Você precisará excluir manualmente as transações importadas.

### 4. As regras personalizadas afetam transações antigas?
Não. As regras só afetam novas importações. Transações já importadas mantêm sua categorização original.

### 5. Posso importar dados de qualquer banco ou cartão?
Sim, desde que você converta os dados para o formato JSON especificado neste guia.

### 6. O que acontece se eu não informar uma categoria?
O sistema tentará categorizar automaticamente usando suas regras personalizadas e, se não houver correspondência, usará os padrões do sistema.

### 7. Como sei se minhas regras personalizadas estão funcionando?
No resumo da importação, você verá estatísticas de categorização:
- X transações categorizadas por regras personalizadas
- Y transações categorizadas por padrões do sistema
- Z transações sem categoria

---

## Exemplos Completos

### Exemplo 1: Fatura Nubank com Compras Parceladas

[arquivo: `nubank_janeiro_2025.json`]
```json
{
  "cartao": {
    "bandeira": "mastercard",
    "ultimosDigitos": "5678",
    "nome": "Cartão Nubank",
    "limite": 5000.00,
    "diaVencimento": 10,
    "diaFechamento": 5
  },
  "fatura": {
    "mes": 1,
    "ano": 2025,
    "dataVencimento": "2025-02-10",
    "valorTotal": 1523.50
  },
  "transacoes": [
    {
      "data": "2025-01-05",
      "descricao": "UBER *TRIP",
      "valor": 25.50,
      "estabelecimento": "UBER"
    },
    {
      "data": "2025-01-07",
      "descricao": "IFOOD *PEDIDO",
      "valor": 45.00,
      "estabelecimento": "IFOOD"
    },
    {
      "data": "2025-01-10",
      "descricao": "NOTEBOOK DELL",
      "valor": 3600.00,
      "parcelada": true,
      "numeroParcelas": 12,
      "parcelaAtual": 1
    },
    {
      "data": "2025-01-15",
      "descricao": "MERCADO EXTRA",
      "valor": 235.80,
      "categoria": "Alimentação"
    },
    {
      "data": "2025-01-20",
      "descricao": "NETFLIX",
      "valor": 39.90,
      "categoria": "Entretenimento"
    }
  ]
}
```

### Exemplo 2: Extrato Itaú

[arquivo: `itau_janeiro_2025.json`]
```json
{
  "conta": {
    "banco": "Itaú",
    "numeroConta": "12345-6",
    "agencia": "0001",
    "tipo": "corrente",
    "nome": "Conta Corrente Itaú"
  },
  "extrato": {
    "dataInicio": "2025-01-01",
    "dataFim": "2025-01-31",
    "saldoInicial": 1000.00,
    "saldoFinal": 1520.00
  },
  "transacoes": [
    {
      "data": "2025-01-05",
      "descricao": "Salário - Empresa XYZ",
      "valor": 5000.00,
      "tipo": "receita",
      "categoria": "Salário"
    },
    {
      "data": "2025-01-10",
      "descricao": "Pagamento Cartão de Crédito",
      "valor": -1500.00,
      "tipo": "despesa"
    },
    {
      "data": "2025-01-15",
      "descricao": "PIX para João Silva",
      "valor": -250.00,
      "tipo": "transferencia"
    },
    {
      "data": "2025-01-20",
      "descricao": "Pagamento de Aluguel",
      "valor": -1800.00,
      "tipo": "despesa",
      "categoria": "Moradia"
    },
    {
      "data": "2025-01-25",
      "descricao": "Freelance - Cliente ABC",
      "valor": 800.00,
      "tipo": "receita",
      "categoria": "Freelance"
    }
  ]
}
```

### Exemplo 3: Boletos Diversos

[arquivo: `boletos_fevereiro_2025.json`]
```json
{
  "boletos": [
    {
      "codigoBarras": "34191.79001 01043.510047 91020.150008 1 96610000001234",
      "valor": 150.00,
      "dataVencimento": "2025-02-10",
      "descricao": "Conta de Luz - Janeiro/2025",
      "tipo": "luz",
      "beneficiario": "CEMIG"
    },
    {
      "codigoBarras": "23793.38128 60000.013506 10020.700128 4 98730000005000",
      "valor": 50.00,
      "dataVencimento": "2025-02-15",
      "descricao": "Conta de Água - Janeiro/2025",
      "tipo": "agua",
      "beneficiario": "COPASA",
      "dataPagamento": "2025-02-14",
      "contaPagamento": "12345-6"
    },
    {
      "codigoBarras": "03399.87542 14000.000013 90000.200014 7 99450000008000",
      "valor": 80.00,
      "dataVencimento": "2025-02-20",
      "descricao": "Internet - Fibra 200MB",
      "tipo": "internet",
      "beneficiario": "VIVO FIBRA"
    },
    {
      "codigoBarras": "84650.00001 1.01990 10000.250013 3 97230000015000",
      "valor": 1500.00,
      "dataVencimento": "2025-02-05",
      "descricao": "Aluguel - Apartamento 303",
      "tipo": "aluguel",
      "beneficiario": "João da Silva",
      "dataPagamento": "2025-02-04",
      "contaPagamento": "12345-6"
    }
  ]
}
```

---

## Suporte

Se você encontrar problemas ou tiver dúvidas:

1. Verifique se seu JSON está no formato correto
2. Consulte a seção de erros comuns
3. Entre em contato com o suporte técnico

**Dica:** Use um validador JSON online (como jsonlint.com) para verificar se seu arquivo está bem formatado antes de importar.
