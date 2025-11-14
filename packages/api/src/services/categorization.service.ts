import type { FonteCategorizacao } from '@my-billings/shared';
import type { ClientSession } from 'mongoose';
import { CategoriaModel } from '../models/categoria.model';
import { RegraCategorizacaoModel } from '../models/regra-categorizacao.model';
import type { CategoriaId, RegraCategorizacaoId, UsuarioId } from '../models/types/branded-ids';
import { logger } from '../utils/logger.js';

const REGEX_TIMEOUT_MS = 100;

export type CategorizationResult = {
  categoriaId: CategoriaId | null;
  fonte: FonteCategorizacao;
  regraCategorizacaoId?: RegraCategorizacaoId;
};

type CustomRule = {
  id: RegraCategorizacaoId;
  padrao: string;
  categoriaId: CategoriaId;
  prioridade: number;
  tipoCorrespondencia: 'contém' | 'exato' | 'regex';
};

type DefaultPattern = {
  pattern: string | RegExp;
  categoria: string;
  type: 'contains' | 'regex';
};

const DEFAULT_PATTERNS: DefaultPattern[] = [
  // Transporte
  { pattern: /\buber\b/i, categoria: 'Transporte', type: 'regex' },
  { pattern: /\b99\b/i, categoria: 'Transporte', type: 'regex' },
  { pattern: /\bcabify\b/i, categoria: 'Transporte', type: 'regex' },
  { pattern: /\bgasolina\b/i, categoria: 'Transporte', type: 'regex' },
  { pattern: /\bposto\b/i, categoria: 'Transporte', type: 'regex' },

  // Alimentação
  { pattern: /\bifood\b/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\brappi\b/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /uber\s*eats/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\brestaurant/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\bpadaria\b/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\bmercado\b/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\bsupermercado\b/i, categoria: 'Alimentação', type: 'regex' },
  { pattern: /\blanchonete\b/i, categoria: 'Alimentação', type: 'regex' },

  // Entretenimento
  { pattern: /\bnetflix\b/i, categoria: 'Entretenimento', type: 'regex' },
  { pattern: /\bspotify\b/i, categoria: 'Entretenimento', type: 'regex' },
  { pattern: /\bprime\s*video\b/i, categoria: 'Entretenimento', type: 'regex' },
  { pattern: /\bdisney\b/i, categoria: 'Entretenimento', type: 'regex' },
  { pattern: /\bcinema\b/i, categoria: 'Entretenimento', type: 'regex' },
  { pattern: /\bingresso\b/i, categoria: 'Entretenimento', type: 'regex' },

  // Compras
  { pattern: /\bamazon\b/i, categoria: 'Compras', type: 'regex' },
  { pattern: /\bmercado\s*livre\b/i, categoria: 'Compras', type: 'regex' },
  { pattern: /\bshopee\b/i, categoria: 'Compras', type: 'regex' },
  { pattern: /\bali\s*express\b/i, categoria: 'Compras', type: 'regex' },

  // Saúde
  { pattern: /\bfarmacia\b/i, categoria: 'Saúde', type: 'regex' },
  { pattern: /\bdrogaria\b/i, categoria: 'Saúde', type: 'regex' },
  { pattern: /\bclinica\b/i, categoria: 'Saúde', type: 'regex' },
  { pattern: /\bhospital\b/i, categoria: 'Saúde', type: 'regex' },
  { pattern: /\bmedic/i, categoria: 'Saúde', type: 'regex' },
];

const matchCustomRule = (descricao: string, rule: CustomRule): boolean => {
  const normalizedDescricao = descricao.toLowerCase().trim();
  const normalizedPattern = rule.padrao.toLowerCase().trim();

  if (rule.tipoCorrespondencia === 'exato') {
    return normalizedDescricao === normalizedPattern;
  }

  if (rule.tipoCorrespondencia === 'contém') {
    return normalizedDescricao.includes(normalizedPattern);
  }

  if (rule.tipoCorrespondencia === 'regex') {
    try {
      const regex = new RegExp(rule.padrao, 'i');
      const startTime = Date.now();
      const match = regex.test(descricao);
      const duration = Date.now() - startTime;

      if (duration > REGEX_TIMEOUT_MS) {
        logger.warn(
          `Regex timeout (${duration}ms): pattern="${rule.padrao}" descricao="${descricao.substring(0, 50)}..."`
        );
        return false; // Fail-safe
      }

      return match;
    } catch (error) {
      logger.error(`Regex error: pattern="${rule.padrao}"`, error);
      return false;
    }
  }

  return false;
};

const findBestMatchingRule = (descricao: string, rules: CustomRule[]): CustomRule | null => {
  const matchingRules = rules.filter((rule) => matchCustomRule(descricao, rule));

  if (matchingRules.length === 0) {
    return null;
  }

  matchingRules.sort((a, b) => {
    if (a.prioridade !== b.prioridade) {
      return b.prioridade - a.prioridade;
    }

    return b.padrao.length - a.padrao.length;
  });

  return matchingRules[0];
};

const matchDefaultPattern = async (
  descricao: string,
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<CategoriaId | null> => {
  const normalizedDescricao = descricao.toLowerCase().trim();

  for (const pattern of DEFAULT_PATTERNS) {
    let matches = false;

    if (pattern.type === 'regex' && pattern.pattern instanceof RegExp) {
      matches = pattern.pattern.test(normalizedDescricao);
    } else if (pattern.type === 'contains' && typeof pattern.pattern === 'string') {
      matches = normalizedDescricao.includes(pattern.pattern.toLowerCase());
    }

    if (matches) {
      const query = CategoriaModel.findOne({
        usuarioId,
        nome: pattern.categoria,
      }).lean();

      const categoria = session ? await query.session(session) : await query;

      if (categoria) {
        return categoria._id as CategoriaId;
      }
    }
  }

  return null;
};

export const inferCategory = async (
  descricao: string,
  usuarioId: UsuarioId,
  session?: ClientSession
): Promise<CategorizationResult> => {
  const query = RegraCategorizacaoModel.find({
    usuarioId,
    ativo: true,
  })
    .sort({ prioridade: -1 })
    .lean();

  const customRules = session ? await query.session(session) : await query;

  const rules: CustomRule[] = customRules.map((rule) => ({
    id: rule._id as RegraCategorizacaoId,
    padrao: rule.padrao,
    categoriaId: rule.categoriaId as CategoriaId,
    prioridade: rule.prioridade,
    tipoCorrespondencia: rule.tipoCorrespondencia,
  }));

  const bestRule = findBestMatchingRule(descricao, rules);

  if (bestRule) {
    return {
      categoriaId: bestRule.categoriaId,
      fonte: 'custom',
      regraCategorizacaoId: bestRule.id,
    };
  }

  const defaultCategoriaId = await matchDefaultPattern(descricao, usuarioId, session);

  if (defaultCategoriaId) {
    return {
      categoriaId: defaultCategoriaId,
      fonte: 'default',
    };
  }

  return {
    categoriaId: null,
    fonte: 'nenhuma',
  };
};

export const inferCategoryBatch = async (
  transacoes: Array<{ descricao: string }>,
  usuarioId: UsuarioId
): Promise<CategorizationResult[]> => {
  const customRules = await RegraCategorizacaoModel.find({
    usuarioId,
    ativo: true,
  })
    .sort({ prioridade: -1 })
    .lean();

  const rules: CustomRule[] = customRules.map((rule) => ({
    id: rule._id as RegraCategorizacaoId,
    padrao: rule.padrao,
    categoriaId: rule.categoriaId as CategoriaId,
    prioridade: rule.prioridade,
    tipoCorrespondencia: rule.tipoCorrespondencia,
  }));

  const results: CategorizationResult[] = [];

  for (const transacao of transacoes) {
    const bestRule = findBestMatchingRule(transacao.descricao, rules);

    if (bestRule) {
      results.push({
        categoriaId: bestRule.categoriaId,
        fonte: 'custom',
        regraCategorizacaoId: bestRule.id,
      });
      continue;
    }

    const defaultCategoriaId = await matchDefaultPattern(transacao.descricao, usuarioId);

    if (defaultCategoriaId) {
      results.push({
        categoriaId: defaultCategoriaId,
        fonte: 'default',
      });
      continue;
    }

    results.push({
      categoriaId: null,
      fonte: 'nenhuma',
    });
  }

  return results;
};
