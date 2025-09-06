import { t } from "@lingui/macro";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@reactive-resume/ui";
import { CardElement, Elements, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { useEffect, useState } from "react";

import { toast } from "@/client/hooks/use-toast";

// ✅ Helper functions
const formatAmount = (amount: number, currency: string) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount / 100);
};

// ✅ Initialize Stripe dynamically - no hardcoded keys
const getStripePromise = async () => {
  try {
    // Get publishable key from backend API
    const response = await fetch("/api/stripe/config");
    const config = await response.json();

    if (!config.publishableKey) {
      throw new Error("Stripe publishable key not configured");
    }

    return await loadStripe(config.publishableKey);
  } catch (error) {
    throw new Error(
      `Failed to initialize Stripe: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
};

type PaymentFormProps = {
  clientSecret: string;
  amount: number;
  currency: string;
  onSuccess: () => void;
  onError: (error: string) => void;
};

const PaymentForm = ({ clientSecret, amount, currency, onSuccess, onError }: PaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (paymentIntent.status === "succeeded") {
        toast({
          title: t`Pagamento realizado com sucesso!`,
          description: t`Seus créditos foram adicionados à sua conta.`,
          variant: "success",
        });
        onSuccess();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t`Erro no pagamento`;
      toast({
        title: t`Erro no pagamento`,
        description: errorMessage,
        variant: "error",
      });
      onError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{t`Pagamento Seguro`}</CardTitle>
        <div className="text-2xl font-bold text-primary">{formatAmount(amount, currency)}</div>
      </CardHeader>

      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="rounded-md border p-3">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "16px",
                    color: "#424770",
                    "::placeholder": {
                      color: "#aab7c4",
                    },
                  },
                  invalid: {
                    color: "#9e2146",
                  },
                },
                hidePostalCode: true,
              }}
            />
          </div>

          <Button type="submit" disabled={!stripe || isProcessing} className="w-full">
            {isProcessing ? t`Processando...` : t`Pagar Agora`}
          </Button>

          <div className="text-muted-foreground text-center text-xs">
            {t`Pagamento processado de forma segura pela Stripe`}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

type StripePaymentFormProps = {
  clientSecret: string;
  amount: number;
  currency?: string;
  onSuccess: () => void;
  onError: (error: string) => void;
};

export const StripePaymentForm = ({
  clientSecret,
  amount,
  currency = "brl",
  onSuccess,
  onError,
}: StripePaymentFormProps) => {
  const appearance = {
    theme: "stripe" as const,
    variables: {
      colorPrimary: "hsl(var(--primary))",
    },
  };

  const options = {
    clientSecret,
    appearance,
    locale: "pt-BR" as const,
  };

  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);

  // Initialize Stripe when component mounts
  useEffect(() => {
    if (!stripePromise) {
      setStripePromise(getStripePromise());
    }
  }, [stripePromise]);

  if (!stripePromise) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <CardContent className="flex justify-center p-8">
          <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Elements stripe={stripePromise} options={options}>
      <PaymentForm
        clientSecret={clientSecret}
        amount={amount}
        currency={currency}
        onSuccess={onSuccess}
        onError={onError}
      />
    </Elements>
  );
};
