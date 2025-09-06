import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TransactionType } from "@prisma/client";
import { PrismaService } from "nestjs-prisma";

import { CreditsService } from "../credits/credits.service";
import { PaymentMethod } from "./dto/payment.dto";

export type CreditPackage = {
  id: string;
  credits: number;
  price: number;
  label: string;
  badge?: string;
  savings?: string;
};

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  // Brazilian-friendly credit packages
  private readonly CREDIT_PACKAGES: CreditPackage[] = [
    {
      id: "basic",
      credits: 5,
      price: 9.9,
      label: "Pacote Básico",
    },
    {
      id: "popular",
      credits: 15,
      price: 24.9,
      label: "Pacote Popular",
      badge: "Mais Vendido",
    },
    {
      id: "professional",
      credits: 30,
      price: 39.9,
      label: "Pacote Profissional",
      savings: "33% de desconto",
    },
    {
      id: "business",
      credits: 100,
      price: 99.9,
      label: "Pacote Empresarial",
      savings: "50% de desconto",
    },
  ];

  constructor(
    private prisma: PrismaService,
    private creditsService: CreditsService,
    private configService: ConfigService,
  ) {}

  getCreditPackages(): CreditPackage[] {
    return this.CREDIT_PACKAGES;
  }

  async createPaymentIntent(
    userId: string,
    packageId: string,
    _paymentMethod: PaymentMethod = PaymentMethod.PIX,
  ) {
    const creditPackage = this.CREDIT_PACKAGES.find((p) => p.id === packageId);
    if (!creditPackage) {
      throw new Error("Pacote de créditos inválido");
    }

    // Here you would integrate with PagSeguro or MercadoPago
    // For now, we'll create a mock payment record
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amount: creditPackage.price,
        credits: creditPackage.credits,
        provider: "pagseguro",
        status: "pending",
        metadata: {
          packageId,
          packageLabel: creditPackage.label,
        },
      },
    });

    // In production, you would return the payment provider's checkout URL
    return {
      paymentId: payment.id,
      checkoutUrl: `https://sandbox.pagseguro.uol.com.br/checkout/${payment.id}`,
      // For PIX payments
      pixQrCode: this.generateMockPixQrCode(payment.id, creditPackage.price),
    };
  }

  async processWebhook(provider: string, payload: Record<string, unknown>) {
    this.logger.log(`Processing ${provider} webhook`, payload);

    // Parse webhook based on provider
    if (provider === "pagseguro") {
      return this.processPagSeguroWebhook(payload);
    } else if (provider === "mercadopago") {
      this.processMercadoPagoWebhook(payload);
      return;
    }

    throw new Error("Provider não suportado");
  }

  private async processPagSeguroWebhook(payload: Record<string, unknown>) {
    // In production, verify webhook signature and parse real data
    const { reference, status } = payload;

    const payment = await this.prisma.payment.findFirst({
      where: { id: reference as string },
    });

    if (!payment) {
      throw new Error("Pagamento não encontrado");
    }

    if (status === "3" || status === "approved") {
      // PagSeguro status 3 = paid
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "completed",
          transactionId: payload.code as string,
        },
      });

      // Add credits to user
      await this.creditsService.addCredits(
        payment.userId,
        payment.credits,
        TransactionType.PURCHASE,
        `Compra de ${payment.credits} créditos`,
        { paymentId: payment.id },
      );

      this.logger.log(`Payment ${payment.id} completed, ${payment.credits} credits added`);
    }
  }

  private processMercadoPagoWebhook(payload: Record<string, unknown>) {
    // Similar to PagSeguro, but with MercadoPago's format
    const { status } = payload;

    if (status === "approved") {
      // Process payment similar to PagSeguro
    }
  }

  private generateMockPixQrCode(paymentId: string, amount: number): string {
    // In production, generate real PIX QR code
    // This is just a mock for demonstration
    const pixKey = this.configService.get("PIX_KEY") || "email@example.com";
    const merchantName = "Reactive Resume Brasil";

    return `00020126330014BR.GOV.BCB.PIX0114${pixKey}520400005303986540${amount.toFixed(2)}5802BR5913${merchantName}6009SAO PAULO62070503***6304`;
  }

  async getUserPaymentHistory(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });
  }

  async getPaymentStatus(userId: string, paymentId: string) {
    const payment = await this.prisma.payment.findFirst({
      where: {
        id: paymentId,
        userId: userId,
      },
    });

    if (!payment) {
      throw new BadRequestException("Pagamento não encontrado");
    }

    return {
      id: payment.id,
      status: payment.status,
      amount: payment.amount,
      credits: payment.credits,
      createdAt: payment.createdAt,
    };
  }
}
