/**
 * Cookie Consent Banner for LGPD Compliance
 * Brazilian General Data Protection Law (LGPD) compliance
 *
 * Note: Contains legally required Portuguese text for LGPD compliance
 */

/* eslint-disable lingui/no-unlocalized-strings */

import { useEffect, useState } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { LGPD_STRINGS, LgpdEmoji, LgpdText } from "./lgpd-text";

const CONSENT_KEY = "lgpd-cookie-consent";
const CONSENT_VERSION = "1.0";

type ConsentPreferences = {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  version: string;
  timestamp: string;
};

export function CookieConsentBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const savedConsent = localStorage.getItem(CONSENT_KEY);

    if (savedConsent) {
      try {
        const consent = JSON.parse(savedConsent) as ConsentPreferences;
        // Show banner if consent version is outdated
        if (consent.version !== CONSENT_VERSION) {
          setShowBanner(true);
        }
      } catch {
        setShowBanner(true);
      }
    } else {
      setShowBanner(true);
    }
  }, []);

  const saveConsent = (preferences: Omit<ConsentPreferences, "timestamp" | "version">) => {
    const consentData: ConsentPreferences = {
      ...preferences,
      version: CONSENT_VERSION,
      timestamp: new Date().toISOString(),
    };

    localStorage.setItem(CONSENT_KEY, JSON.stringify(consentData));
    setShowBanner(false);

    // Reload page to apply consent preferences
    window.location.reload();
  };

  const handleAcceptAll = () => {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
    });
  };

  const handleRejectOptional = () => {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  };

  const handleCustomize = () => {
    setShowDetails(!showDetails);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4">
      <Card className="mx-auto max-w-4xl border-t-4 border-t-blue-500 bg-white shadow-xl">
        <div className="p-6">
          {/* Main consent message */}
          <div className="mb-4">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              <LgpdEmoji emoji="🍪" label="Cookie" />{" "}
              <LgpdText>{LGPD_STRINGS.COOKIES_AND_PRIVACY}</LgpdText>
            </h3>
            <p className="text-sm leading-relaxed text-gray-700">
              <LgpdText>{LGPD_STRINGS.COOKIE_CONSENT_TEXT}</LgpdText>{" "}
              <Link to="/privacy-policy" className="text-blue-600 underline hover:text-blue-800">
                <LgpdText>{LGPD_STRINGS.PRIVACY_POLICY}</LgpdText>
              </Link>{" "}
              <LgpdText>{LGPD_STRINGS.LGPD_COMPLIANCE}</LgpdText>
            </p>
          </div>

          {/* Detailed preferences (if shown) */}
          {showDetails && (
            <div className="mb-4 rounded-lg bg-gray-50 p-4">
              <h4 className="mb-3 font-medium text-gray-900">
                <LgpdText>{LGPD_STRINGS.COOKIE_PREFERENCES}</LgpdText>
              </h4>

              <div className="space-y-3 text-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-900">
                      <LgpdText>{LGPD_STRINGS.NECESSARY_COOKIES}</LgpdText>
                    </div>
                    <div className="text-gray-600">
                      <LgpdText>{LGPD_STRINGS.NECESSARY_COOKIES_DESC}</LgpdText>
                    </div>
                  </div>
                  <div className="ml-4 rounded bg-green-100 px-2 py-1 text-xs text-green-800">
                    <LgpdText>{LGPD_STRINGS.ALWAYS_ACTIVE}</LgpdText>
                  </div>
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-900">
                      <LgpdText>{LGPD_STRINGS.ANALYTICS_COOKIES}</LgpdText>
                    </div>
                    <div className="text-gray-600">
                      <LgpdText>{LGPD_STRINGS.ANALYTICS_COOKIES_DESC}</LgpdText>
                    </div>
                  </div>
                  <div className="ml-4 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                    <LgpdText>{LGPD_STRINGS.OPTIONAL}</LgpdText>
                  </div>
                </div>

                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-gray-900">
                      <LgpdText>{LGPD_STRINGS.MARKETING_COOKIES}</LgpdText>
                    </div>
                    <div className="text-gray-600">
                      <LgpdText>{LGPD_STRINGS.MARKETING_COOKIES_DESC}</LgpdText>
                    </div>
                  </div>
                  <div className="ml-4 rounded bg-gray-100 px-2 py-1 text-xs text-gray-600">
                    <LgpdText>{LGPD_STRINGS.OPTIONAL}</LgpdText>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <Button
              variant="outline"
              size="sm"
              className="order-2 sm:order-1"
              onClick={handleCustomize}
            >
              <LgpdText>
                {showDetails ? LGPD_STRINGS.HIDE_DETAILS : LGPD_STRINGS.CUSTOMIZE}
              </LgpdText>
            </Button>

            <div className="order-1 flex flex-col gap-2 sm:order-2 sm:flex-row">
              <Button variant="outline" className="text-sm" onClick={handleRejectOptional}>
                <LgpdText>{LGPD_STRINGS.ONLY_NECESSARY}</LgpdText>
              </Button>
              <Button className="bg-blue-600 text-sm hover:bg-blue-700" onClick={handleAcceptAll}>
                <LgpdText>{LGPD_STRINGS.ACCEPT_ALL}</LgpdText>
              </Button>
            </div>
          </div>

          {/* Legal notice */}
          <div className="mt-4 border-t border-gray-200 pt-3">
            <p className="text-center text-xs text-gray-500">
              <LgpdText>{LGPD_STRINGS.LGPD_COMPLIANCE}</LgpdText>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

/**
 * Hook to check cookie consent status
 */
export function useCookieConsent() {
  const [consent, setConsent] = useState<ConsentPreferences | null>(null);

  useEffect(() => {
    const savedConsent = localStorage.getItem(CONSENT_KEY);
    if (savedConsent) {
      try {
        const parsed = JSON.parse(savedConsent) as ConsentPreferences;
        setConsent(parsed);
      } catch {
        setConsent(null);
      }
    }
  }, []);

  return {
    consent,
    hasConsent: consent !== null,
    hasAnalyticsConsent: consent?.analytics ?? false,
    hasMarketingConsent: consent?.marketing ?? false,
  };
}

/**
 * Clear cookie consent preferences
 */
function clearConsent() {
  localStorage.removeItem(CONSENT_KEY);
  window.location.reload();
}

/**
 * Component to show current cookie preferences
 */
export function CookiePreferences() {
  const { consent } = useCookieConsent();

  if (!consent) {
    return (
      <div className="text-sm text-gray-500">
        <LgpdText>Nenhuma preferência de cookie salva.</LgpdText>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="font-medium text-gray-900">
        <LgpdText>Suas Preferências de Cookies:</LgpdText>
      </h3>

      <div className="grid grid-cols-1 gap-2 text-sm">
        <div className="flex justify-between">
          <span>
            <LgpdText>{LGPD_STRINGS.NECESSARY_COOKIES}:</LgpdText>
          </span>
          <span className="font-medium text-green-600">
            <LgpdText>Ativo</LgpdText>
          </span>
        </div>
        <div className="flex justify-between">
          <span>
            <LgpdText>{LGPD_STRINGS.ANALYTICS_COOKIES}:</LgpdText>
          </span>
          <span className={consent.analytics ? "text-green-600" : "text-red-600"}>
            <LgpdText>{consent.analytics ? "Ativo" : "Desativado"}</LgpdText>
          </span>
        </div>
        <div className="flex justify-between">
          <span>
            <LgpdText>{LGPD_STRINGS.MARKETING_COOKIES}:</LgpdText>
          </span>
          <span className={consent.marketing ? "text-green-600" : "text-red-600"}>
            <LgpdText>{consent.marketing ? "Ativo" : "Desativado"}</LgpdText>
          </span>
        </div>
      </div>

      <div className="border-t pt-2">
        <p className="mb-2 text-xs text-gray-500">
          <LgpdText>Consentimento dado em:</LgpdText>{" "}
          {new Date(consent.timestamp).toLocaleString("pt-BR")}
        </p>
        <Button variant="outline" size="sm" onClick={clearConsent}>
          <LgpdText>Alterar Preferências</LgpdText>
        </Button>
      </div>
    </div>
  );
}
