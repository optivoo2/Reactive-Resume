import { t } from "@lingui/macro";
import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@reactive-resume/ui";
import { useState } from "react";

import { toast } from "@/client/hooks/use-toast";

// Initialize Stripe outside of component render
const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || 
  process.env.STRIPE_PUBLISHABLE_KEY || 
  "pk_test_your_publishable_key_here"
);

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

      if (paymentIntent?.status === "succeeded") {
        toast({
          title: t`Pagamento realizado com sucesso!`,
          description: t`Seus créditos foram adicionados à sua conta.`,
          variant: "success",
        });
        onSuccess();
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Erro no pagamento";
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

  const formatAmount = (amount: number, currency: string) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>{t`Pagamento Seguro`}</CardTitle>
        <div className="text-2xl font-bold text-primary">
          {formatAmount(amount, currency)}
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 border rounded-md">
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
          
          <Button
            type="submit"
            disabled={!stripe || isProcessing}
            className="w-full"
          >
            {isProcessing ? t`Processando...` : t`Pagar Agora`}
          </Button>
          
          <div className="text-xs text-center text-muted-foreground">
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
  onError 
}: StripePaymentFormProps) => {
  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: 'hsl(var(--primary))',
    },
  };

  const options = {
    clientSecret,
    appearance,
    locale: 'pt-BR' as const,
  };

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