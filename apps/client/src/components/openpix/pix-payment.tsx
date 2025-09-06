import { t, Trans } from "@lingui/macro";
import { ArrowCounterClockwise, Check, Copy } from "@phosphor-icons/react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@reactive-resume/ui";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

import { toast } from "@/client/hooks/use-toast";

type PixCharge = {
  id: string;
  correlationID: string;
  brCode: string;
  qrCode: {
    encodedImage: string;
    payload: string;
  };
  value: number;
  status: string;
};

type PixPaymentProps = {
  charge: PixCharge;
  credits: number;
  onPaymentComplete?: () => void;
  onCancel?: () => void;
};

export const PixPayment: React.FC<PixPaymentProps> = ({
  charge,
  credits,
  onPaymentComplete,
  onCancel,
}) => {
  const [paymentStatus, setPaymentStatus] = useState<"waiting" | "completed" | "expired">(
    "waiting",
  );
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  // Computed values for translations
  // eslint-disable-next-line lingui/no-unlocalized-strings
  const formattedPrice = `R$ ${(charge.value / 100).toFixed(2)}`;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const timeDisplay = `${minutes}:${seconds}`;

  // Copy PIX code to clipboard
  const copyPixCode = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(charge.brCode);
      setCopied(true);
      toast({
        title: t`Copiado!`,
        description: t`Código PIX copiado para a área de transferência`,
      });
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      toast({
        title: t`Erro ao copiar`,
        description: t`Não foi possível copiar o código PIX`,
        variant: "error",
      });
    }
  };

  // Check payment status
  const checkPaymentStatus = async (): Promise<void> => {
    try {
      const response = await fetch(`/api/openpix/status/${charge.correlationID}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("authToken")}`,
        },
      });
      const data = await response.json();

      if (data.paid) {
        setPaymentStatus("completed");
        onPaymentComplete?.();
        toast({
          title: t`Pagamento confirmado!`,
          description: t`${credits} créditos foram adicionados à sua conta`,
        });
      }
    } catch {
      // Silently handle error - polling will retry
    }
  };

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || paymentStatus !== "waiting") return;

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);
    return () => {
      clearTimeout(timer);
    };
  }, [timeLeft, paymentStatus]);

  // Auto-check payment status every 5 seconds
  useEffect(() => {
    if (paymentStatus !== "waiting") return;

    const interval = setInterval(() => {
      void checkPaymentStatus();
    }, 5000);
    return () => {
      clearInterval(interval);
    };
  }, [paymentStatus, charge.correlationID, checkPaymentStatus]);

  // Expire payment after 5 minutes
  useEffect(() => {
    if (timeLeft <= 0) {
      setPaymentStatus("expired");
      onCancel?.();
    }
  }, [timeLeft, onCancel]);

  if (paymentStatus === "completed") {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100">
            <Check className="size-8 text-green-600" />
          </div>
          <CardTitle className="text-green-600">
            <Trans>Pagamento Confirmado!</Trans>
          </CardTitle>
          <CardDescription>
            <Trans>{credits} créditos foram adicionados à sua conta</Trans>
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (paymentStatus === "expired") {
    return (
      <Card className="mx-auto max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-red-600">
            <Trans>Pagamento Expirado</Trans>
          </CardTitle>
          <CardDescription>
            <Trans>O tempo para pagamento expirou. Tente novamente.</Trans>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" onClick={onCancel}>
            <Trans>Voltar</Trans>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader className="text-center">
        <CardTitle>
          <Trans>Pagamento PIX</Trans>
        </CardTitle>
        <CardDescription>
          <Trans>
            {credits} créditos por {formattedPrice}
          </Trans>
        </CardDescription>
        <Badge variant="secondary" className="mx-auto">
          <Trans>Expira em {timeDisplay}</Trans>
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* QR Code */}
        <div className="flex justify-center rounded-lg border bg-white p-4">
          <QRCodeSVG value={charge.brCode} size={200} level="M" marginSize={4} />
        </div>

        {/* PIX Code */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            <Trans>Código PIX (Copie e Cole)</Trans>
          </label>
          <div className="flex gap-2">
            <input
              readOnly
              type="text"
              value={charge.brCode}
              className="flex-1 rounded border bg-gray-50 p-2 font-mono text-xs"
            />
            <Button
              size="sm"
              variant="outline"
              className="px-3"
              onClick={() => {
                void copyPixCode();
              }}
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div className="rounded-lg bg-blue-50 p-3 text-sm">
          <h4 className="mb-1 font-medium text-blue-900">
            <Trans>Como pagar:</Trans>
          </h4>
          <ol className="list-inside list-decimal space-y-1 text-blue-800">
            <li>
              <Trans>Abra o app do seu banco</Trans>
            </li>
            <li>
              <Trans>Escolha a opção PIX</Trans>
            </li>
            <li>
              <Trans>Escaneie o QR Code ou cole o código</Trans>
            </li>
            <li>
              <Trans>Confirme o pagamento</Trans>
            </li>
          </ol>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => {
              void checkPaymentStatus();
            }}
          >
            <ArrowCounterClockwise className="mr-1 size-4" />
            <Trans>Verificar Status</Trans>
          </Button>
          <Button variant="ghost" size="sm" className="flex-1" onClick={onCancel}>
            <Trans>Cancelar</Trans>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
