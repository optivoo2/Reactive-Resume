import { t } from "@lingui/macro";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@reactive-resume/ui";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { toast } from "@/client/hooks/use-toast";
import { useStripeConfig } from "@/client/services/stripe";

import { StripeCheckoutForm } from "./stripe-checkout-form";

// ✅ Stripe promise singleton
let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = async (publishableKey: string) => {
  if (!stripePromise) {
    stripePromise = loadStripe(publishableKey);
  }
  return stripePromise;
};

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { data: stripeConfig, isLoading: configLoading } = useStripeConfig();
  const [stripe, setStripe] = useState<Stripe | null>(null);

  // Get URL parameters
  const clientSecret = searchParams.get("client_secret");
  const paymentIntentId = searchParams.get("payment_intent");
  const priceId = searchParams.get("price_id");
  const amount = searchParams.get("amount");

  // ✅ Initialize Stripe
  useEffect(() => {
    if (stripeConfig?.publishableKey) {
      getStripe(stripeConfig.publishableKey)
        .then(setStripe)
        .catch((_error: unknown) => {
          // console.error("Failed to load Stripe:", error); // TODO: Use proper logging
          toast({
            title: t`Erro ao carregar Stripe`,
            description: t`Não foi possível inicializar o sistema de pagamento.`,
            variant: "error",
          });
        });
    }
  }, [stripeConfig]);

  // ✅ Validate required parameters
  useEffect(() => {
    if (!clientSecret || !paymentIntentId) {
      toast({
        title: t`Parâmetros inválidos`,
        description: t`Informações de pagamento estão ausentes. Redirecionando...`,
        variant: "error",
      });
      setTimeout(() => navigate("/dashboard/credits"), 3000);
    }
  }, [clientSecret, paymentIntentId, navigate]);

  const handlePaymentSuccess = () => {
    toast({
      title: t`Pagamento realizado com sucesso!`,
      description: t`Seus créditos foram adicionados à sua conta.`,
      variant: "success",
    });

    // Redirect to credits page after success
    setTimeout(() => navigate("/dashboard/credits"), 2000);
  };

  const handlePaymentError = (error: string) => {
    toast({
      title: t`Erro no pagamento`,
      description: error,
      variant: "error",
    });
  };

  const handleCancel = () => {
    void navigate("/dashboard/credits");
  };

  // ✅ Format amount for display
  const formatAmount = (amountStr: string | null) => {
    if (!amountStr) return t`R$ 0,00`;
    const amountNum = Number.parseInt(amountStr, 10) / 100;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amountNum);
  };

  // ✅ Loading state
  if (configLoading || !stripe || !clientSecret) {
    return (
      <div className="container mx-auto max-w-2xl py-8">
        <Card>
          <CardHeader className="text-center">
            <CardTitle>{t`Carregando pagamento...`}</CardTitle>
            <CardDescription>{t`Preparando seu checkout seguro.`}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center">
              <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ✅ Stripe Elements options
  const options = {
    clientSecret,
    appearance: {
      theme: "stripe" as const,
      variables: {
        colorPrimary: "hsl(var(--primary))",
        colorBackground: "hsl(var(--background))",
        colorText: "hsl(var(--foreground))",
        colorDanger: "hsl(var(--destructive))",
        fontFamily: t`system-ui, sans-serif`,
      },
    },
    locale: "pt-BR" as const,
  };

  return (
    <div className="container mx-auto max-w-2xl py-8">
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle>{t`Finalizar Pagamento`}</CardTitle>
            <CardDescription>{t`Complete seu pagamento seguro via Stripe`}</CardDescription>
          </CardHeader>
        </Card>

        {/* Payment Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{t`Detalhes do Pagamento`}</span>
              <span className="text-2xl font-bold text-primary">{formatAmount(amount)}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>{t`ID do Pagamento:`}</span>
              <code className="text-xs">{paymentIntentId}</code>
            </div>
            {priceId && (
              <div className="flex justify-between text-sm">
                <span>{t`ID do Preço:`}</span>
                <code className="text-xs">{priceId}</code>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stripe Checkout Form */}
        <Elements stripe={stripe} options={options}>
          <StripeCheckoutForm
            clientSecret={clientSecret}
            amount={Number.parseInt(amount ?? "0")}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        </Elements>

        {/* Cancel button */}
        <div className="text-center">
          <Button variant="outline" onClick={handleCancel}>
            {t`Cancelar e Voltar`}
          </Button>
        </div>
      </div>
    </div>
  );
};
