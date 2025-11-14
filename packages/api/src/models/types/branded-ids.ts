import type { Types } from 'mongoose';

export type UsuarioId = Types.ObjectId & { readonly __brand: 'UsuarioId' };
export type ContaId = Types.ObjectId & { readonly __brand: 'ContaId' };
export type CartaoId = Types.ObjectId & { readonly __brand: 'CartaoId' };
export type CategoriaId = Types.ObjectId & {
  readonly __brand: 'CategoriaId';
};
export type CategoriaTemplateId = Types.ObjectId & {
  readonly __brand: 'CategoriaTemplateId';
};
export type TransacaoId = Types.ObjectId & {
  readonly __brand: 'TransacaoId';
};
export type EmprestimoId = Types.ObjectId & {
  readonly __brand: 'EmprestimoId';
};
export type ParcelaId = Types.ObjectId & { readonly __brand: 'ParcelaId' };
export type MetaId = Types.ObjectId & { readonly __brand: 'MetaId' };
export type BoletoId = Types.ObjectId & { readonly __brand: 'BoletoId' };
export type OrcamentoId = Types.ObjectId & {
  readonly __brand: 'OrcamentoId';
};
export type InvestimentoId = Types.ObjectId & {
  readonly __brand: 'InvestimentoId';
};
export type AporteId = Types.ObjectId & { readonly __brand: 'AporteId' };
export type ResgateId = Types.ObjectId & { readonly __brand: 'ResgateId' };
export type RendimentoId = Types.ObjectId & {
  readonly __brand: 'RendimentoId';
};
export type PlanId = Types.ObjectId & { readonly __brand: 'PlanId' };
export type FeatureId = Types.ObjectId & { readonly __brand: 'FeatureId' };
export type SubscriptionId = Types.ObjectId & {
  readonly __brand: 'SubscriptionId';
};
export type ImportacaoId = Types.ObjectId & {
  readonly __brand: 'ImportacaoId';
};
export type RegraCategorizacaoId = Types.ObjectId & {
  readonly __brand: 'RegraCategorizacaoId';
};

export const asUsuarioId = (id: Types.ObjectId): UsuarioId => id as UsuarioId;
export const asContaId = (id: Types.ObjectId): ContaId => id as ContaId;
export const asCartaoId = (id: Types.ObjectId): CartaoId => id as CartaoId;
export const asCategoriaId = (id: Types.ObjectId): CategoriaId => id as CategoriaId;
export const asCategoriaTemplateId = (id: Types.ObjectId): CategoriaTemplateId =>
  id as CategoriaTemplateId;
export const asTransacaoId = (id: Types.ObjectId): TransacaoId => id as TransacaoId;
export const asEmprestimoId = (id: Types.ObjectId): EmprestimoId => id as EmprestimoId;
export const asParcelaId = (id: Types.ObjectId): ParcelaId => id as ParcelaId;
export const asMetaId = (id: Types.ObjectId): MetaId => id as MetaId;
export const asBoletoId = (id: Types.ObjectId): BoletoId => id as BoletoId;
export const asOrcamentoId = (id: Types.ObjectId): OrcamentoId => id as OrcamentoId;
export const asInvestimentoId = (id: Types.ObjectId): InvestimentoId => id as InvestimentoId;
export const asAporteId = (id: Types.ObjectId): AporteId => id as AporteId;
export const asResgateId = (id: Types.ObjectId): ResgateId => id as ResgateId;
export const asRendimentoId = (id: Types.ObjectId): RendimentoId => id as RendimentoId;
export const asPlanId = (id: Types.ObjectId): PlanId => id as PlanId;
export const asFeatureId = (id: Types.ObjectId): FeatureId => id as FeatureId;
export const asSubscriptionId = (id: Types.ObjectId): SubscriptionId => id as SubscriptionId;
export const asImportacaoId = (id: Types.ObjectId): ImportacaoId => id as ImportacaoId;
export const asRegraCategorizacaoId = (id: Types.ObjectId): RegraCategorizacaoId =>
  id as RegraCategorizacaoId;
