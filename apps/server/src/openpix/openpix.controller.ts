import { Body, Controller, Get, Param, Post, Req, UseGuards } from "@nestjs/common";
import { UserWithSecrets } from "@reactive-resume/dto";
import type { Request } from "express";

import { JwtGuard } from "@/server/auth/guards/jwt.guard";
import { CreditsService } from "@/server/credits/credits.service";
import { User } from "@/server/user/decorators/user.decorator";

import { OpenPixService } from "./openpix.service";

type CreatePixChargeDto = {
  credits: number;
  customerData?: {
    name?: string;
    email?: string;
    taxID?: string;
    phone?: string;
  };
};

@Controller("openpix")
export class OpenPixController {
  constructor(
    private readonly openPixService: OpenPixService,
    private readonly creditsService: CreditsService,
  ) {}

  /**
   * Create a PIX charge for credit purchase
   */
  @Post("create-charge")
  @UseGuards(JwtGuard)
  async createCharge(
    @Body() dto: CreatePixChargeDto,
    @User() user: UserWithSecrets,
  ): Promise<{ success: boolean; charge: Record<string, unknown>; message: string }> {
    const correlationID = `RR_${user.id}_${Date.now()}`;

    // Calculate price (R$ 0.10 per credit = 10 centavos)
    const priceInCents = dto.credits * 10;

    const chargeData = {
      correlationID,
      value: priceInCents,
      comment: `${dto.credits} créditos para Reactive Resume`,
      customer: dto.customerData
        ? {
            name: dto.customerData.name ?? user.name ?? "",
            email: dto.customerData.email ?? user.email ?? "",
            taxID: dto.customerData.taxID,
            phone: dto.customerData.phone,
          }
        : {
            name: user.name ?? "",
            email: user.email,
          },
    };

    const response = await this.openPixService.createPixCharge(chargeData);

    // Store pending payment in our system
    await this.creditsService.createPendingPayment({
      userId: user.id,
      correlationID,
      credits: dto.credits,
      amount: priceInCents / 100, // Store in reais
      provider: "openpix",
      paymentMethod: "pix",
    });

    return {
      success: true,
      charge: response.charge,
      message: `Cobrança PIX criada para ${dto.credits} créditos`,
    };
  }

  /**
   * Check payment status
   */
  @Get("status/:correlationID")
  @UseGuards(JwtGuard)
  async getPaymentStatus(
    @Param("correlationID") correlationID: string,
  ): Promise<{ correlationID: string; status: string; paid: boolean }> {
    const status = await this.openPixService.getChargeStatus(correlationID);
    return {
      correlationID,
      status: status.status,
      paid: status.paid,
    };
  }

  /**
   * Generate static PIX QR for custom amounts
   */
  @Post("static-qr")
  @UseGuards(JwtGuard)
  async createStaticQR(@Body() body: { credits?: number }): Promise<{
    success: boolean;
    qrCode: string;
    payload: string;
    credits?: number;
    message: string;
  }> {
    const valueInCents = body.credits ? body.credits * 10 : undefined;
    const qrData = await this.openPixService.createStaticPixQR(valueInCents);

    return {
      success: true,
      qrCode: qrData.qrCode,
      payload: qrData.payload,
      credits: body.credits,
      message: body.credits
        ? `QR Code estático para ${body.credits} créditos`
        : "QR Code estático - valor livre",
    };
  }

  /**
   * Webhook endpoint for OpenPix payment notifications
   */
  @Post("webhook")
  async handleWebhook(@Req() req: Request): Promise<{ received: boolean; data?: unknown }> {
    const handler = this.openPixService.getWebhookHandler(this.creditsService);

    try {
      // Process webhook through OpenPix handler
      const result = await handler.POST(req as unknown as Parameters<typeof handler.POST>[0]);
      return { received: true, data: result };
    } catch {
      // Error handled by webhook handler
      return { received: false };
    }
  }

  /**
   * Get available credit packages
   */
  @Get("packages")
  @UseGuards(JwtGuard)
  getPackages(): {
    packages: {
      id: string;
      credits: number;
      price: number;
      priceInCents: number;
      description: string;
      popular: boolean;
      savings?: string;
    }[];
  } {
    return {
      packages: [
        {
          id: "starter",
          credits: 100,
          price: 10,
          priceInCents: 1000,
          description: "Pacote Iniciante - 100 créditos",
          popular: false,
        },
        {
          id: "popular",
          credits: 500,
          price: 45,
          priceInCents: 4500,
          description: "Pacote Popular - 500 créditos",
          popular: true,
          savings: "10% de desconto!",
        },
        {
          id: "premium",
          credits: 1200,
          price: 100,
          priceInCents: 10_000,
          description: "Pacote Premium - 1200 créditos",
          popular: false,
          savings: "17% de desconto!",
        },
        {
          id: "enterprise",
          credits: 3000,
          price: 240,
          priceInCents: 24_000,
          description: "Pacote Empresa - 3000 créditos",
          popular: false,
          savings: "20% de desconto!",
        },
      ],
    };
  }

  /**
   * Quick PIX for specific packages
   */
  @Post("package/:packageId")
  @UseGuards(JwtGuard)
  async purchasePackage(
    @Param("packageId") packageId: string,
    @User() user: UserWithSecrets,
    @Body() customerData?: { name?: string; taxID?: string; phone?: string },
  ): Promise<{ success: boolean; charge: Record<string, unknown>; message: string }> {
    const packages = this.getPackages();
    const selectedPackage = packages.packages.find((p) => p.id === packageId);

    if (!selectedPackage) {
      throw new Error("Pacote não encontrado");
    }

    return this.createCharge(
      {
        credits: selectedPackage.credits,
        customerData: customerData ?? {},
      },
      user,
    );
  }
}
