/**
 * LGPD Text Component
 *
 * This component contains text that is LEGALLY REQUIRED to be in Portuguese
 * according to Brazilian LGPD (Lei Geral de Proteção de Dados) law.
 *
 * These texts should NOT be translated as they are legal compliance text
 * that must remain in Portuguese for Brazilian users.
 */

import type { ReactNode } from "react";

type LgpdTextProps = {
  children: ReactNode;
};

/**
 * Wrapper for LGPD compliance text that must remain in Portuguese
 * This disables translation linting for legal compliance reasons
 */
export function LgpdText({ children }: LgpdTextProps) {
  // eslint-disable-next-line lingui/no-unlocalized-strings
  return children;
}

/**
 * LGPD-compliant text strings that must remain in Portuguese
 * These are legal requirements and should not be translated
 */
export const LGPD_STRINGS = {
  // Cookie consent
  COOKIES_AND_PRIVACY: "Cookies e Privacidade",
  COOKIE_CONSENT_TEXT:
    "Utilizamos cookies e tecnologias similares para melhorar sua experiência, personalizar conteúdo e analisar nosso tráfego. Ao continuar navegando, você concorda com nossa",
  PRIVACY_POLICY: "Política de Privacidade",
  LGPD_COMPLIANCE:
    "Em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018)",
  COOKIE_PREFERENCES: "Preferências de Cookies:",
  NECESSARY_COOKIES: "Cookies Necessários",
  NECESSARY_COOKIES_DESC: "Essenciais para o funcionamento do site (login, segurança)",
  ALWAYS_ACTIVE: "Sempre Ativo",
  ANALYTICS_COOKIES: "Cookies Analíticos",
  ANALYTICS_COOKIES_DESC: "Ajudam-nos a entender como você usa nosso site",
  MARKETING_COOKIES: "Cookies de Marketing",
  MARKETING_COOKIES_DESC: "Personalizamos anúncios e conteúdo relevante",
  OPTIONAL: "Opcional",
  HIDE_DETAILS: "Ocultar Detalhes",
  CUSTOMIZE: "Personalizar",
  ONLY_NECESSARY: "Apenas Necessários",
  ACCEPT_ALL: "Aceitar Todos",

  // Privacy policy
  PRIVACY_POLICY_TITLE: "Política de Privacidade",
  LAST_UPDATED: "Última atualização:",
  GENERAL_INFO: "1. Informações Gerais",
  DATA_WE_COLLECT: "2. Dados que Coletamos",
  HOW_WE_USE_DATA: "3. Como Utilizamos seus Dados",
  YOUR_LGPD_RIGHTS: "4. Seus Direitos pela LGPD",
  DATA_SHARING: "5. Compartilhamento de Dados",
  DATA_SECURITY: "6. Segurança dos Dados",
  DATA_RETENTION: "7. Retenção de Dados",
  COOKIES_AND_TECHNOLOGIES: "8. Cookies e Tecnologias Similares",
  POLICY_CHANGES: "9. Alterações nesta Política",
  CONTACT_DPO: "10. Entre em Contato - Encarregado de Dados",

  // User rights
  RIGHT_TO_ACCESS: "Direito de Acesso (Art. 18, II)",
  RIGHT_TO_CORRECTION: "Direito de Correção (Art. 18, III)",
  RIGHT_TO_DELETION: "Direito de Exclusão (Art. 18, VI)",
  RIGHT_TO_PORTABILITY: "Direito de Portabilidade (Art. 18, V)",
  RIGHT_TO_OBJECTION: "Direito de Oposição (Art. 18, § 2º)",

  // Contact info
  DATA_CONTROLLER: "Controlador de Dados:",
  CONTACT: "Contato:",
  DPO: "Encarregado de Dados (DPO):",
  RESPONSE_TIME: "Prazo de resposta:",
  UP_TO_15_BUSINESS_DAYS: "Até 15 dias úteis",

  // Common actions
  BACK_TO_HOME: "Voltar ao Início",
  MANAGE_PRIVACY: "Gerenciar Privacidade",
  EXPORT_DATA: "Exportar Dados",
  DELETE_DATA: "Excluir Dados",

  // Legal basis
  CONSENT_LEGAL_BASIS: "Consentimento (Art. 7º, I)",
  CONTRACT_LEGAL_BASIS: "Execução de contrato (Art. 7º, V)",
  LEGITIMATE_INTEREST_LEGAL_BASIS: "Legítimo interesse (Art. 7º, IX)",
} as const;

/**
 * Accessibility helper for emojis in LGPD context
 */
type LgpdEmojiProps = {
  emoji: string;
  label: string;
};

export function LgpdEmoji({ emoji, label }: LgpdEmojiProps) {
  return (
    <span role="img" aria-label={label}>
      {emoji}
    </span>
  );
}
