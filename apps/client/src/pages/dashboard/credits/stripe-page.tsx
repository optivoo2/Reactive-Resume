import { t, Trans } from "@lingui/macro";
import { Coins, CreditCard, Lightning } from "@phosphor-icons/react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@reactive-resume/ui";
import { useState } from "react";

import { StripePaymentForm } from "@/client/components/stripe/stripe-payment-form";
import { toast } from "@/client/hooks/use-toast";
import { useUser } from "@/client/services/user";

type CreditPackage = {
  id: string;
  name: string;
  credits: number;
  price: number; // in cents
  currency: string;
  description: string;
  features: string[];
  popular?: boolean;
  savings?: string;
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price / 100);
};

export const StripeCreditsPage = () => {
  const { user, refetch } = useUser();
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);

  const creditPackages: CreditPackage[] = [
    {
      id: "starter",
      name: "Pacote Iniciante",
      credits: 50,
      price: 500, // R$ 5.00
      currency: "brl",
      description: "Perfeito para começar",
      features: [
        "50 créditos",
        "Criação de currículo básico",
        "1 template personalizado",
        "Suporte por email",
      ],
    },
    {
      id: "professional",
      name: "Pacote Profissional",
      credits: 200,
      price: 1500, // R$ 15.00
      currency: "brl",
      description: "Ideal para uso regular",
      popular: true,
      savings: "Economize 25%",
      features: [
        "200 créditos",
        "Criação de currículo avançado",
        "5 templates personalizados",
        "Exportação em PDF premium",
        "Suporte prioritário",
      ],
    },
    {
      id: "enterprise",
      name: "Pacote Empresarial",
      credits: 500,
      price: 3000, // R$ 30.00
      currency: "brl",
      description: "Para uso intensivo",
      savings: "Economize 40%",
      features: [
        "500 créditos",
        "Currículos ilimitados",
        "Todos os templates",
        "IA para melhoria de texto",
        "Remoção de marca d'água",
        "Suporte 24/7",
      ],
    },
  ];

  const handlePurchase = async (creditPackage: CreditPackage) => {
    setLoading(true);
    setSelectedPackage(creditPackage);

    try {
      const response = await fetch("/api/stripe/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
        body: JSON.stringify({
          credits: creditPackage.credits,
          currency: creditPackage.currency,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Falha ao criar pagamento");
      }

      const { clientSecret } = await response.json();
      setClientSecret(clientSecret);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
      toast({
        title: t`Erro ao processar pagamento`,
        description: errorMessage,
        variant: "error",
      });
      setSelectedPackage(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async () => {
    toast({
      title: t`Pagamento realizado com sucesso!`,
      description: t`${selectedPackage?.credits} créditos foram adicionados à sua conta.`,
      variant: "success",
    });

    // Refresh user data to show updated credits
    await refetch();
    
    // Reset state
    setClientSecret(null);
    setSelectedPackage(null);
  };

  const handlePaymentError = (error: string) => {
    toast({
      title: t`Erro no pagamento`,
      description: error,
      variant: "error",
    });
    
    // Reset state
    setClientSecret(null);
    setSelectedPackage(null);
  };

  // If we have a clientSecret, show the payment form
  if (clientSecret && selectedPackage) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">
              {t`Finalizar Pagamento`}
            </h1>
            <p className="text-muted-foreground">
              {selectedPackage.name} - {selectedPackage.credits} {t`créditos`}
            </p>
          </div>

          <StripePaymentForm
            clientSecret={clientSecret}
            amount={selectedPackage.price}
            currency={selectedPackage.currency}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />

          <div className="mt-4 text-center">
            <Button
              variant="ghost"
              onClick={() => {
                setClientSecret(null);
                setSelectedPackage(null);
              }}
            >
              {t`Cancelar`}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
          <Coins className="h-8 w-8 text-primary" />
          {t`Comprar Créditos`}
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          <Trans>
            Compre créditos para desbloquear recursos premium como IA para melhoramento de texto,
            exportação em PDF avançada e remoção de marca d'água.
          </Trans>
        </p>
      </div>

      {/* Current Credits */}
      <div className="mb-8">
        <Card className="max-w-sm mx-auto">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Coins className="h-5 w-5" />
              {t`Seus Créditos`}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-3xl font-bold text-primary">
              {user?.credits || 0}
            </div>
            <p className="text-sm text-muted-foreground">
              {t`créditos disponíveis`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Credit Packages */}
      <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto">
        {creditPackages.map((pkg) => (
          <Card
            key={pkg.id}
            className={`relative transition-all hover:shadow-lg ${
              pkg.popular ? "border-primary shadow-lg scale-105" : ""
            }`}
          >
            {pkg.popular && (
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">
                  {t`Mais Popular`}
                </Badge>
              </div>
            )}

            {pkg.savings && (
              <div className="absolute -top-2 right-4">
                <Badge variant="secondary" className="text-xs">
                  {pkg.savings}
                </Badge>
              </div>
            )}

            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">{pkg.name}</CardTitle>
              <CardDescription>{pkg.description}</CardDescription>
              <div className="text-3xl font-bold text-primary">
                {formatPrice(pkg.price)}
              </div>
              <div className="text-sm text-muted-foreground">
                {pkg.credits} {t`créditos`} • {formatPrice(pkg.price / pkg.credits)} {t`por crédito`}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-2 text-sm">
                {pkg.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Lightning className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                onClick={() => handlePurchase(pkg)}
                disabled={loading}
                className="w-full"
                variant={pkg.popular ? "default" : "outline"}
              >
                {loading && selectedPackage?.id === pkg.id ? (
                  <>
                    <CreditCard className="h-4 w-4 mr-2 animate-spin" />
                    {t`Processando...`}
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4 mr-2" />
                    {t`Comprar Agora`}
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Security Note */}
      <div className="text-center mt-8 text-sm text-muted-foreground">
        <p>
          <Trans>
            🔒 Pagamentos processados com segurança pela Stripe. Seus dados financeiros estão
            protegidos com criptografia de nível bancário.
          </Trans>
        </p>
      </div>
    </div>
  );
};