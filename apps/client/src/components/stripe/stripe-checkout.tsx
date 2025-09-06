import { t } from "@lingui/macro";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@reactive-resume/ui";
import type { Stripe } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useState } from "react";

import { toast } from "@/client/hooks/use-toast";

// ✅ Utility function moved to outer scope
const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(price / 100);
};

// Initialize Stripe
let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = () => {
  if (!stripePromise) {
    // Get publishable key from environment or API
    const publishableKey =
      process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY ?? process.env.STRIPE_PUBLISHABLE_KEY;

    if (!publishableKey) {
      throw new Error(t`Stripe publishable key is not configured`);
    }

    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
};

type CreditPackage = {
  id: string;
  name: string;
  credits: number;
  price: number;
  currency: string;
  description: string;
  popular?: boolean;
};

type StripeCheckoutProps = {
  packages: CreditPackage[];
  onPaymentSuccess?: (credits: number) => void;
  onPaymentError?: (error: string) => void;
};

export const StripeCheckout = ({
  packages,
  onPaymentSuccess: _onPaymentSuccess,
  onPaymentError,
}: StripeCheckoutProps) => {
  const [loading, setLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);

  const handlePurchase = async (creditPackage: CreditPackage) => {
    setLoading(true);
    setSelectedPackage(creditPackage);

    try {
      const stripe = await getStripe();
      if (!stripe) {
        throw new Error("Stripe não pôde ser carregado");
      }

      // Create payment intent on your backend
      const response = await fetch("/api/stripe/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Add auth header if needed
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          credits: creditPackage.credits,
          currency: creditPackage.currency,
        }),
      });

      if (!response.ok) {
        throw new Error("Falha ao criar pagamento");
      }

      const { clientSecret: _clientSecret } = await response.json();

      // TODO: Implement proper Stripe Elements for card input
      // For now, redirect to Stripe Checkout for payment processing
      throw new Error("Direct card processing not implemented. Please use Stripe Checkout.");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t`Erro desconhecido`;

      toast({
        title: t`Erro no pagamento`,
        description: errorMessage,
        variant: "error",
      });

      onPaymentError?.(errorMessage);
    } finally {
      setLoading(false);
      setSelectedPackage(null);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {packages.map((pkg) => (
        <Card key={pkg.id} className={`relative ${pkg.popular ? "border-primary shadow-lg" : ""}`}>
          {pkg.popular && (
            <div className="absolute -top-2 left-1/2 -translate-x-1/2">
              <span className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">
                {t`Mais Popular`}
              </span>
            </div>
          )}

          <CardHeader className="text-center">
            <CardTitle className="text-xl">{pkg.name}</CardTitle>
            <CardDescription>{pkg.description}</CardDescription>
            <div className="text-3xl font-bold text-primary">
              {formatPrice(pkg.price, pkg.currency)}
            </div>
            <div className="text-sm text-gray-600">
              {pkg.credits} {t`créditos`}
            </div>
          </CardHeader>

          <CardContent>
            <Button
              disabled={loading}
              className="w-full"
              variant={pkg.popular ? "primary" : "outline"}
              onClick={() => handlePurchase(pkg)}
            >
              {loading && selectedPackage?.id === pkg.id ? t`Processando...` : t`Comprar Agora`}
            </Button>

            <div className="mt-2 text-center text-xs text-gray-600">
              {t`Pagamento seguro via Stripe`}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
