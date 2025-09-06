import { t } from "@lingui/macro";
import { CheckCircle, Coins } from "@phosphor-icons/react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@reactive-resume/ui";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { toast } from "@/client/hooks/use-toast";

export const CheckoutSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get URL parameters from Stripe redirect
  const paymentIntent = searchParams.get("payment_intent");
  const _paymentIntentClientSecret = searchParams.get("payment_intent_client_secret");
  const redirectStatus = searchParams.get("redirect_status");

  useEffect(() => {
    if (redirectStatus === "succeeded") {
      toast({
        title: t`Pagamento realizado com sucesso!`,
        description: t`Seus créditos foram adicionados à sua conta.`,
        variant: "success",
      });
    } else if (redirectStatus === "failed") {
      toast({
        title: t`Pagamento não foi concluído`,
        description: t`Houve um problema com seu pagamento. Tente novamente.`,
        variant: "error",
      });
    }
  }, [redirectStatus]);

  const handleGoToCredits = () => {
    void navigate("/dashboard/credits");
  };

  const handleGoToDashboard = () => {
    void navigate("/dashboard");
  };

  return (
    <div className="container mx-auto max-w-2xl py-8">
      <div className="space-y-6">
        {redirectStatus === "succeeded" ? (
          // ✅ Success state
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-100">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-600">
                {t`Pagamento Realizado com Sucesso!`}
              </CardTitle>
              <CardDescription>
                {t`Sua transação foi processada e seus créditos foram adicionados à sua conta.`}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {paymentIntent && (
                <div className="rounded-lg bg-green-50 p-4">
                  <div className="text-sm">
                    <div className="font-medium text-green-800">{t`ID da Transação:`}</div>
                    <code className="text-green-700">{paymentIntent}</code>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Button size="lg" className="w-full" onClick={handleGoToCredits}>
                  <Coins size={20} className="mr-2" />
                  {t`Ver Meus Créditos`}
                </Button>

                <Button variant="outline" className="w-full" onClick={handleGoToDashboard}>
                  {t`Ir para o Dashboard`}
                </Button>
              </div>

              <div className="text-muted-foreground text-xs">
                {t`Você receberá um comprovante por email em alguns minutos.`}
              </div>
            </CardContent>
          </Card>
        ) : redirectStatus === "failed" ? (
          // ❌ Failed state
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100">
                <svg
                  className="size-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <CardTitle className="text-2xl text-red-600">{t`Pagamento Não Concluído`}</CardTitle>
              <CardDescription>
                {t`Houve um problema ao processar seu pagamento. Nenhuma cobrança foi feita.`}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {paymentIntent && (
                <div className="rounded-lg bg-red-50 p-4">
                  <div className="text-sm">
                    <div className="font-medium text-red-800">{t`ID da Tentativa:`}</div>
                    <code className="text-red-700">{paymentIntent}</code>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <Button size="lg" className="w-full" onClick={handleGoToCredits}>
                  {t`Tentar Novamente`}
                </Button>

                <Button variant="outline" className="w-full" onClick={handleGoToDashboard}>
                  {t`Voltar ao Dashboard`}
                </Button>
              </div>

              <div className="text-muted-foreground text-xs">
                {t`Se o problema persistir, entre em contato com nosso suporte.`}
              </div>
            </CardContent>
          </Card>
        ) : (
          // ⏳ Processing/Unknown state
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-blue-100">
                <div className="size-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              </div>
              <CardTitle className="text-2xl text-blue-600">
                {t`Processando Pagamento...`}
              </CardTitle>
              <CardDescription>{t`Aguarde enquanto confirmamos seu pagamento.`}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="text-muted-foreground text-sm">
                {t`Isso pode levar alguns segundos. Por favor, não feche esta página.`}
              </div>

              <Button variant="outline" className="w-full" onClick={handleGoToCredits}>
                {t`Ir para Créditos`}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
