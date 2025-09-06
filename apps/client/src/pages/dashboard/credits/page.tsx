import { t, Trans } from "@lingui/macro";
import { Bank, Check, Coins, CreditCard, Gift, Lightning, QrCode } from "@phosphor-icons/react";
import { useState } from "react";

import { PixPayment } from "@/client/components/openpix/pix-payment";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/client/components/ui/tabs";
import { toast } from "@/client/hooks/use-toast";
import { openPixService, type PixCharge } from "@/client/services/openpix";
import { useCreatePayment } from "@/client/services/payment";
import { useUser } from "@/client/services/user";

type CreditPackage = {
  id: string;
  credits: number;
  price: number;
  label: string;
  description: string;
  features: string[];
  badge?: string;
  savings?: string;
  recommended?: boolean;
};

// eslint-disable-next-line lingui/no-unlocalized-strings
const formatPrice = (price: number) => `R$ ${price.toFixed(2)}`;

export const CreditsPage = () => {
  const { user } = useUser();
  const createPayment = useCreatePayment();
  const [selectedPackage, setSelectedPackage] = useState("popular");
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "card" | "boleto">("pix");
  const [showPixPayment, setShowPixPayment] = useState(false);
  const [currentPixCharge, setCurrentPixCharge] = useState<PixCharge | null>(null);
  const [currentCredits, setCurrentCredits] = useState<number>(0);

  const getCreditPackages = (): CreditPackage[] => [
    {
      id: "basic",
      credits: 5,
      price: 9.9,
      label: t`Pacote Básico`,
      description: t`Ideal para criar alguns currículos`,
      features: [t`5 créditos`, t`Crie até 5 currículos`, t`Acesso a templates básicos`],
    },
    {
      id: "popular",
      credits: 15,
      price: 24.9,
      label: t`Pacote Popular`,
      badge: t`Mais Vendido`,
      description: t`Perfeito para quem está procurando emprego`,
      features: [
        t`15 créditos`,
        t`Crie múltiplos currículos`,
        t`Acesso a templates premium`,
        t`Exportação em DOCX`,
      ],
      recommended: true,
    },
    {
      id: "professional",
      credits: 30,
      price: 39.9,
      label: t`Pacote Profissional`,
      savings: "33%",
      description: t`Para profissionais exigentes`,
      features: [
        t`30 créditos`,
        t`Todos os recursos disponíveis`,
        t`Remover marca d'água`,
        t`Suporte prioritário`,
      ],
    },
    {
      id: "business",
      credits: 100,
      price: 99.9,
      label: t`Pacote Empresarial`,
      savings: "50%",
      description: t`Ideal para equipes e RH`,
      features: [
        t`100 créditos`,
        t`Perfeito para equipes`,
        t`Todos os recursos premium`,
        t`Suporte dedicado`,
      ],
    },
  ];

  const handlePurchase = async (packageId: string) => {
    try {
      if (paymentMethod === "pix") {
        // Use OpenPix for PIX payments
        const selectedPkg = creditPackages.find((pkg) => pkg.id === packageId);
        if (!selectedPkg) {
          throw new Error("Package not found");
        }

        const result = await openPixService.createCharge({
          credits: selectedPkg.credits,
          customerData: {
            name: user?.name ?? "",
            email: user?.email ?? "",
          },
        });

        setCurrentPixCharge(result.charge);
        setCurrentCredits(selectedPkg.credits);
        setShowPixPayment(true);

        toast({
          title: t`PIX gerado com sucesso!`,
          description: t`Escaneie o QR Code para finalizar o pagamento.`,
        });
      } else {
        // Use existing payment service for card/boleto
        const result = await createPayment.mutateAsync({
          packageId,
          paymentMethod,
        });

        // Redirect to payment provider
        window.location.href = result.checkoutUrl;
      }
    } catch {
      // Error handled by toast
      toast({
        title: t`Erro ao processar pagamento`,
        description: t`Por favor, tente novamente.`,
        variant: "destructive",
      });
    }
  };

  const handlePixPaymentComplete = () => {
    setShowPixPayment(false);
    setCurrentPixCharge(null);
    setCurrentCredits(0);

    toast({
      title: t`Pagamento confirmado!`,
      description: t`Seus créditos foram adicionados com sucesso.`,
    });

    // Refresh user data to show updated credits
    window.location.reload();
  };

  const handlePixCancel = () => {
    setShowPixPayment(false);
    setCurrentPixCharge(null);
    setCurrentCredits(0);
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

      {/* Payment Methods */}
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle>{t`Método de Pagamento`}</CardTitle>
          <CardDescription>{t`Escolha como deseja pagar pelos créditos`}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs
            value={paymentMethod}
            onValueChange={(v) => {
              setPaymentMethod(v as "pix" | "card" | "boleto");
            }}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="pix" className="gap-2">
                <QrCode size={16} />
                PIX
              </TabsTrigger>
              <TabsTrigger value="card" className="gap-2">
                <CreditCard size={16} />
                {t`Cartão`}
              </TabsTrigger>
              <TabsTrigger value="boleto" className="gap-2">
                <Bank size={16} />
                {t`Boleto`}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pix" className="space-y-4">
              <div className="flex items-center gap-2 rounded-lg bg-green-50 p-4 dark:bg-green-950">
                <Lightning size={20} className="text-green-600" />
                <span className="text-sm">{t`Pagamento instantâneo e sem taxas!`}</span>
              </div>
            </TabsContent>

            <TabsContent value="card" className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t`Pague com cartão de crédito ou débito. Processamento seguro via PagSeguro.`}
              </p>
            </TabsContent>

            <TabsContent value="boleto" className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {t`Gere um boleto bancário. O pagamento pode levar até 3 dias úteis para ser processado.`}
              </p>
            </TabsContent>
          </Tabs>

          <Button
            className="mt-6 w-full"
            size="lg"
            disabled={createPayment.isPending}
            onClick={() => {
              void handlePurchase(selectedPackage);
            }}
          >
            {createPayment.isPending ? t`Processando...` : t`Finalizar Compra`}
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

      {/* PIX Payment Modal */}
      {showPixPayment && currentPixCharge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <PixPayment
            charge={currentPixCharge}
            credits={currentCredits}
            onPaymentComplete={handlePixPaymentComplete}
            onCancel={handlePixCancel}
          />
        </div>
      )}
    </div>
  );
};
