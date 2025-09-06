import { t } from "@lingui/macro";
import { loadStripe, Stripe } from "@stripe/stripe-js";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@reactive-resume/ui";
import { useEffect, useState } from "react";

import { toast } from "@/client/hooks/use-toast";

// Initialize Stripe
let stripePromise: Promise<Stripe | null>;

const getStripe = () => {
  if (!stripePromise) {
    // Get publishable key from environment or API
    const publishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || process.env.STRIPE_PUBLISHABLE_KEY;
    
    if (!publishableKey) {
      console.error("Stripe publishable key is not configured");
      return Promise.resolve(null);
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

export const StripeCheckout = ({ packages, onPaymentSuccess, onPaymentError }: StripeCheckoutProps) => {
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

      const { clientSecret } = await response.json();

      // Confirm payment with Stripe
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: {
            // This would typically be a Stripe Elements card input
            // For now, this is a simplified example
          },
        },
      });

      if (error) {
        throw new Error(error.message);
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        toast({
          title: t`Pagamento bem-sucedido!`,
          description: t`${creditPackage.credits} créditos foram adicionados à sua conta.`,
          variant: "success",
        });
        
        onPaymentSuccess?.(creditPackage.credits);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
      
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

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(price / 100);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {packages.map((pkg) => (
        <Card 
          key={pkg.id} 
          className={`relative ${pkg.popular ? "border-primary shadow-lg" : ""}`}
        >
          {pkg.popular && (
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
              <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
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
            <div className="text-sm text-muted-foreground">
              {pkg.credits} {t`créditos`}
            </div>
          </CardHeader>
          
          <CardContent>
            <Button
              onClick={() => handlePurchase(pkg)}
              disabled={loading}
              className="w-full"
              variant={pkg.popular ? "primary" : "outline"}
            >
              {loading && selectedPackage?.id === pkg.id
                ? t`Processando...`
                : t`Comprar Agora`}
            </Button>
            
            <div className="mt-2 text-xs text-center text-muted-foreground">
              {t`Pagamento seguro via Stripe`}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};