import type { FontIssueProfile, NormalizationRule } from '../types.js';

type NormalizationResult = {
  normalizedText: string;
  appliedRules: string[];
  changesCount: number;
};

const MERCADOPAGO_RULES: NormalizationRule[] = [
  // CRITICAL: Rules must run in specific order to avoid conflicts
  // Step 1: Global character mappings (these corrupt ALL instances in MP PDFs)

  {
    id: 'mp-char-e-circumflex',
    pattern: /ê/g,
    replacement: 'M',
    description: 'Fix ê → M (êE$6AõO → ME$6AõO)',
    enabled: true,
  },
  {
    id: 'mp-char-o-tilde',
    pattern: /õ/g,
    replacement: 'D',
    description: 'Fix õ → D (õATA → DATA, õrogasil → Drogasil)',
    enabled: true,
  },
  {
    id: 'mp-char-dollar',
    pattern: /\$/g,
    replacement: 'R',
    description: 'Fix $ → R ($M → RM, $EFS → REIS)',
    enabled: true,
  },
  {
    id: 'mp-char-k',
    pattern: /k/g,
    replacement: 'N',
    description: 'Fix k → N (kOVA → NOVA, PAkE → PANE)',
    enabled: true,
  },
  {
    id: 'mp-char-6-word-start',
    pattern: /\b6/g,
    replacement: 'C',
    description: 'Fix 6 → C at word boundaries (6ompra → Compra)',
    enabled: true,
  },
  {
    id: 'mp-char-superscript-3',
    pattern: /³/g,
    replacement: 'P',
    description: 'Fix ³ → P (³ago → Pago)',
    enabled: true,
  },
  {
    id: 'mp-char-y-separator',
    pattern: /y/g,
    replacement: '*',
    description: 'Fix y → * (separator: MPy → MP*, UBERy → UBER*)',
    enabled: true,
  },
  {
    id: 'mp-char-equals',
    pattern: /=/g,
    replacement: '.',
    description: 'Fix = → . (=ATHE → .ATHE)',
    enabled: true,
  },
  {
    id: 'mp-char-plus',
    pattern: /\+/g,
    replacement: 'F',
    description: 'Fix + → F (+LORESCER → FLORESCER)',
    enabled: true,
  },
  {
    id: 'mp-char-z-uppercase',
    pattern: /Z/g,
    replacement: 'G',
    description: 'Fix Z → G (ZEO → GEO, ZOOGLE → GOOGLE)',
    enabled: true,
  },
  {
    id: 'mp-char-v-uppercase',
    pattern: /V/g,
    replacement: 'I',
    description: 'Fix V → I (VFLLA → IFLLA, AVATFê → AIATIê)',
    enabled: true,
  },
  {
    id: 'mp-char-f-to-v-double',
    pattern: /FF/g,
    replacement: 'LL',
    description: 'Fix FF → LL (IFLLA → ILLA → VILLA after V→I)',
    enabled: true,
  },
  {
    id: 'mp-char-f-single',
    pattern: /F/g,
    replacement: 'I',
    description: 'Fix F → I (IFLLA → IILLA → VILLA)',
    enabled: true,
  },
  {
    id: 'mp-char-b-uppercase',
    pattern: /B/g,
    replacement: 'Q',
    description: 'Fix B → Q (BXEF → QUEF, BXEIROZ → QUEIROZ)',
    enabled: true,
  },
  {
    id: 'mp-char-x-uppercase',
    pattern: /X/g,
    replacement: 'U',
    description: 'Fix X → U (SXPERMERCADO → SUPERMERCADO)',
    enabled: true,
  },
  {
    id: 'mp-char-q-to-h',
    pattern: /Q(?=N|O)/g,
    replacement: 'H',
    description: 'Fix Q → H before N/O (QNA → HNA, Qotel → Hotel)',
    enabled: true,
  },
  {
    id: 'mp-char-w',
    pattern: /W/g,
    replacement: 'z',
    description: 'Fix W → z (faWer → fazer)',
    enabled: true,
  },
  {
    id: 'mp-char-asterisk',
    pattern: /\*/g,
    replacement: 'ç',
    description: 'Fix * → ç (movimenta**es → movimentações)',
    enabled: true,
  },

  // Step 2: Fix numbers and dates
  {
    id: 'mp-char-j-in-numbers',
    pattern: /(\d)J(\d)/g,
    replacement: '$1.$2',
    description: 'Fix J → . in numbers (5J394 → 5.394)',
    enabled: true,
  },
  {
    id: 'mp-date-separator',
    pattern: /(\d{2})í(\d{2})í(\d{4})/g,
    replacement: '$1/$2/$3',
    description: 'Fix date separator: DDíMMíYYYY → DD/MM/YYYY',
    enabled: true,
  },
  {
    id: 'mp-number-corruption-i',
    pattern: /(\d)í(\d)/g,
    replacement: '$1$2',
    description: "Remove 'í' between numbers",
    enabled: true,
  },
  {
    id: 'mp-number-corruption-percent',
    pattern: /(\d)%(\d)/g,
    replacement: '$1$2',
    description: "Remove '%' between numbers",
    enabled: true,
  },
  {
    id: 'mp-number-corruption-paren',
    pattern: /(\d)\)(\d)/g,
    replacement: '$1$2',
    description: "Remove ')' between numbers",
    enabled: true,
  },

  // Step 3: Fix currency symbols
  {
    id: 'mp-currency-rm-to-rs',
    pattern: /RM\s*/g,
    replacement: 'R$',
    description: 'Fix RM → R$ (currency)',
    enabled: true,
  },
  {
    id: 'mp-currency-rr-to-rs',
    pattern: /RR\s*/g,
    replacement: 'R$',
    description: 'Fix RR → R$ (currency)',
    enabled: true,
  },

  // Step 4: Cleanup
  {
    id: 'mp-spacing-words',
    pattern: /([A-Z])\s+([a-z])\s+([a-z])/g,
    replacement: '$1$2$3',
    description: 'Remove extra spacing in words',
    enabled: true,
  },
];

const GENERIC_LATIN_RULES: NormalizationRule[] = [
  {
    id: 'generic-normalize-spaces',
    pattern: /\s{2,}/g,
    replacement: ' ',
    description: 'Normalize multiple spaces to single space',
    enabled: true,
  },
  {
    id: 'generic-trim',
    pattern: /^\s+|\s+$/g,
    replacement: '',
    description: 'Trim leading and trailing spaces',
    enabled: true,
  },
];

const ITAU_RULES: NormalizationRule[] = [
  {
    id: 'itau-normalize-spaces',
    pattern: /\s{2,}/g,
    replacement: ' ',
    description: 'Normalize multiple spaces to single space (Itaú PDFs)',
    enabled: true,
  },
  {
    id: 'itau-trim',
    pattern: /^\s+|\s+$/g,
    replacement: '',
    description: 'Trim leading and trailing spaces',
    enabled: true,
  },
];

export class TextNormalizer {
  private ruleRegistry: Map<FontIssueProfile, NormalizationRule[]>;

  constructor() {
    this.ruleRegistry = new Map([
      ['mercadopago-custom-font', MERCADOPAGO_RULES],
      ['itau-spacing', ITAU_RULES],
      ['generic-latin-fix', GENERIC_LATIN_RULES],
      ['none', []],
    ]);
  }

  normalize(text: string, profile: FontIssueProfile): NormalizationResult {
    const rules = this.ruleRegistry.get(profile) ?? [];
    const appliedRules: string[] = [];
    let normalizedText = text;
    let changesCount = 0;

    for (const rule of rules) {
      if (!rule.enabled) {
        continue;
      }

      const before = normalizedText;
      normalizedText = normalizedText.replace(rule.pattern, rule.replacement);

      if (before !== normalizedText) {
        appliedRules.push(rule.id);
        const matches = before.match(rule.pattern);
        changesCount += matches?.length ?? 0;
      }
    }

    return {
      normalizedText,
      appliedRules,
      changesCount,
    };
  }

  getRules(profile: FontIssueProfile): NormalizationRule[] {
    return this.ruleRegistry.get(profile) ?? [];
  }

  addRule(profile: FontIssueProfile, rule: NormalizationRule): void {
    const rules = this.ruleRegistry.get(profile) ?? [];
    rules.push(rule);
    this.ruleRegistry.set(profile, rules);
  }

  disableRule(profile: FontIssueProfile, ruleId: string): void {
    const rules = this.ruleRegistry.get(profile) ?? [];
    const rule = rules.find((r) => r.id === ruleId);
    if (rule) {
      rule.enabled = false;
    }
  }

  enableRule(profile: FontIssueProfile, ruleId: string): void {
    const rules = this.ruleRegistry.get(profile) ?? [];
    const rule = rules.find((r) => r.id === ruleId);
    if (rule) {
      rule.enabled = true;
    }
  }
}
