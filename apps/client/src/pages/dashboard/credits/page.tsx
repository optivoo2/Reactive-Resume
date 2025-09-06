import { t, Trans } from "@lingui/macro";
import { Check, Coins, CreditCard, Gift } from "@phosphor-icons/react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@reactive-resume/ui";
import { useState } from "react";

import { toast } from "@/client/hooks/use-toast";
import {
  type CreditPackage as StripeCreditPackage,
  useCreateStripePayment,
  useStripeCreditPackages,
} from "@/client/services/stripe";
import { useUser } from "@/client/services/user";

// ✅ Using Stripe's CreditPackage type, extending with UI-specific fields
type CreditPackage = StripeCreditPackage & {
  label?: string;
  features: string[];
  badge?: string;
  recommended?: boolean;
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
};

export const CreditsPage = () => {
  const { user } = useUser();
  const createStripePayment = useCreateStripePayment();
  const { data: stripePackages, isLoading: packagesLoading } = useStripeCreditPackages();
  const [selectedPackage, setSelectedPackage] = useState("popular");
  const [paymentMethod, setPaymentMethod] = useState<"card">("card"); // ✅ Stripe supports card payments primarily
  const [isProcessing, setIsProcessing] = useState(false);

  // ✅ Get credit packages from Stripe with UI enhancements
  const getCreditPackages = (): CreditPackage[] => {
    if (!stripePackages) {
      // Fallback packages while loading
      return [];
    }

    return stripePackages.map(
      (pkg): CreditPackage => ({
        ...pkg,
        price: pkg.price / 100, // Convert from cents to reais for display
        label: pkg.name,
        features: getCreditPackageFeatures(pkg.id, pkg.credits),
        badge: pkg.id === "popular" ? t`Mais Vendido` : undefined,
        recommended: pkg.popular ?? pkg.id === "popular",
      }),
    );
  };

  // ✅ Define features based on package
  const getCreditPackageFeatures = (id: string, credits: number): string[] => {
    const baseFeatures = [
      t`${credits} créditos`,
      t`Criação ilimitada de currículos`,
      t`Exportação em PDF`,
      t`Suporte por email`,
    ];

    switch (id) {
      case "starter": {
        return [...baseFeatures, t`Templates básicos`, t`Suporte por email`];
      }
      case "popular": {
        return [
          ...baseFeatures,
          t`Todos os templates premium`,
          t`Integração com IA`,
          t`Suporte prioritário`,
          t`Sem marca d'água`,
        ];
      }
      case "premium": {
        return [
          ...baseFeatures,
          t`Análise avançada com IA`,
          t`Templates exclusivos`,
          t`Analytics detalhados`,
          t`Suporte prioritário`,
        ];
      }
      case "enterprise": {
        return [
          ...baseFeatures,
          t`Gestão de equipe`,
          t`Templates empresariais`,
          t`Suporte dedicado`,
          t`SLA garantido`,
        ];
      }
      default: {
        return baseFeatures;
      }
    }
  };

  // ✅ Handle purchase with Stripe using Price ID
  const handlePurchase = async (packageId: string) => {
    setIsProcessing(true);

    try {
      const creditPackages = getCreditPackages();
      const selectedPkg = creditPackages.find((pkg) => pkg.id === packageId);

      if (!selectedPkg) {
        throw new Error("Package not found");
      }

      if (!selectedPkg.priceId) {
        throw new Error("Price ID not found for selected package");
      }

      // Create Stripe PaymentIntent with Price ID
      const result = await createStripePayment.mutateAsync({
        priceId: selectedPkg.priceId,
        currency: "brl",
      });

      toast({
        title: t`Redirecionando para pagamento...`,
        description: t`Você será redirecionado para concluir o pagamento seguro.`,
      });

      // ✅ Redirect to proper checkout page with all necessary data
      const checkoutUrl = `/checkout?payment_intent=${result.paymentIntentId}&client_secret=${result.clientSecret}&price_id=${result.priceId}&amount=${result.amount}`;
      window.location.href = checkoutUrl;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : t`Unknown error`;

      toast({
        title: t`Erro ao processar pagamento`,
        description: errorMessage,
        variant: "error",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const creditPackages = getCreditPackages();

  return (
    <div className="container mx-auto max-w-6xl space-y-8 py-8">
      {/* Header */}
      <div className="space-y-4 text-center">
        <h1 className="text-4xl font-bold">{t`Comprar Créditos`}</h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          <Trans>
            Compre créditos para desbloquear recursos premium e criar currículos ilimitados. Sem
            assinaturas mensais - pague apenas pelo que usar!
          </Trans>
        </p>

        {/* Current Credits */}
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2">
          <Coins size={20} />
          <span className="font-medium">
            {t`Seus créditos:`} <strong>{user?.credits ?? 0}</strong>
          </span>
        </div>
      </div>

      {/* Credit Packages */}
      {packagesLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="mb-2 h-6 rounded bg-gray-200" />
                <div className="h-4 w-2/3 rounded bg-gray-200" />
              </CardHeader>
              <CardContent>
                <div className="mb-4 h-8 rounded bg-gray-200" />
                <div className="space-y-2">
                  <div className="h-3 rounded bg-gray-200" />
                  <div className="h-3 w-3/4 rounded bg-gray-200" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {creditPackages.map((pkg) => (
            <Card
              key={pkg.id}
              className={`relative cursor-pointer transition-all hover:shadow-lg ${
                selectedPackage === pkg.id ? "ring-2 ring-primary" : ""
              } ${pkg.recommended ? "scale-105 shadow-lg" : ""}`}
              onClick={() => {
                setSelectedPackage(pkg.id);
              }}
            >
              {pkg.badge && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">{pkg.badge}</Badge>
              )}
              {pkg.savings && (
                <Badge variant="secondary" className="absolute -top-3 right-4">
                  {t`Economize`} {pkg.savings}
                </Badge>
              )}

              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {pkg.label}
                  <Coins size={24} className="text-primary" />
                </CardTitle>
                <CardDescription>{pkg.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="text-center">
                  <span className="text-3xl font-bold">{formatPrice(pkg.price)}</span>
                  <span className="block text-sm text-gray-600 dark:text-gray-400">
                    {pkg.credits} {pkg.credits > 1 ? t`créditos` : t`crédito`}
                  </span>
                </div>

                <ul className="space-y-2">
                  {pkg.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <Check size={16} className="mt-0.5 shrink-0 text-green-600" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Payment Methods */}
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle>{t`Método de Pagamento`}</CardTitle>
          <CardDescription>{t`Escolha como deseja pagar pelos créditos`}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={paymentMethod}
            onValueChange={(v: string) => {
              setPaymentMethod(v as "card");
            }}
          >
            <TabsList className="grid w-full grid-cols-1">
              <TabsTrigger value="card" className="gap-2">
                <CreditCard size={16} />
                {t`Cartão de Crédito/Débito`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="card" className="space-y-4">
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-4 dark:bg-blue-950">
                <CreditCard size={20} className="text-blue-600" />
                <div className="text-sm">
                  <div className="font-medium">{t`Processamento seguro via Stripe`}</div>
                  <div className="text-gray-600 dark:text-gray-400">
                    {t`Aceitamos Visa, Mastercard, Elo e outros cartões`}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Button
            className="mt-6 w-full"
            size="lg"
            disabled={isProcessing || createStripePayment.isPending || packagesLoading}
            onClick={() => {
              void handlePurchase(selectedPackage);
            }}
          >
            {isProcessing || createStripePayment.isPending
              ? t`Processando...`
              : t`Finalizar Compra`}
          </Button>
        </CardContent>
      </Card>

      {/* Referral Program */}
      <Card className="mx-auto max-w-2xl bg-gradient-to-r from-primary/10 to-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift size={24} />
            {t`Programa de Indicação`}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            <Trans>
              Ganhe <strong>3 créditos</strong> para cada amigo que se cadastrar usando seu código!
              Seu amigo também ganha <strong>2 créditos extras</strong> de bônus.
            </Trans>
          </p>

          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-md bg-background p-3 font-mono">
              {user?.referralCode ?? "CODIGO123"}
            </code>
            <Button
              variant="outline"
              onClick={() => {
                void navigator.clipboard.writeText(user?.referralCode ?? "");
                toast({
                  title: t`Código copiado!`,
                  description: t`Compartilhe com seus amigos.`,
                });
              }}
            >
              {t`Copiar`}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
