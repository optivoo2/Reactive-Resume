import { t } from "@lingui/macro";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@reactive-resume/ui";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useState } from "react";

type StripeCheckoutFormProps = {
  clientSecret: string;
  amount: number;
  onSuccess: () => void;
  onError: (error: string) => void;
};

export const StripeCheckoutForm = ({
  clientSecret,
  amount,
  onSuccess,
  onError,
}: StripeCheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // ✅ Format amount for display
  const formatAmount = (amountCents: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(amountCents / 100);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded
      return;
    }

    setIsProcessing(true);
    setMessage(null);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          // Return URL - this will be used if 3D Secure is required
          return_url: `${window.location.origin}/checkout/success`,
        },
        redirect: "if_required",
      });

      if (error) {
        // This point will only be reached if there is an immediate error when
        // confirming the payment. Otherwise, your customer will be redirected to
        // your `return_url`. For some payment methods like iDEAL, your customer will
        // be redirected to an intermediate site first to authorize the payment, then
        // redirected to the `return_url`.
        if (error.type === "card_error" || error.type === "validation_error") {
          setMessage(error.message || t`Erro no pagamento`);
          onError(error.message || t`Erro no pagamento`);
        } else {
          setMessage(t`Ocorreu um erro inesperado`);
          onError(t`Ocorreu um erro inesperado`);
        }
      } else {
        // Payment succeeded
        onSuccess();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t`Erro desconhecido`;
      setMessage(errorMessage);
      onError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentElementOptions = {
    layout: {
      type: "tabs" as const,
      defaultCollapsed: false,
    },
    wallets: {
      applePay: "never" as const,
      googlePay: "never" as const,
    },
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{t`Pagamento Seguro`}</span>
          <span className="text-2xl font-bold text-primary">{formatAmount(amount)}</span>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* ✅ Stripe Payment Element - handles all payment methods */}
          <div className="space-y-4">
            <PaymentElement id="payment-element" options={paymentElementOptions} />
          </div>

          {/* Error message display */}
          {message && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {message}
            </div>
          )}

          {/* Submit button */}
          <Button type="submit" disabled={!stripe || isProcessing} className="w-full" size="lg">
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                {t`Processando...`}
              </div>
            ) : (
              t`Pagar ${formatAmount(amount)}`
            )}
          </Button>

          {/* Security notice */}
          <div className="text-muted-foreground text-center text-xs">
            <div className="flex items-center justify-center gap-1">
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              <span>{t`Pagamento protegido por criptografia SSL`}</span>
            </div>
            <div className="mt-1">{t`Processado com segurança pela Stripe`}</div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
