import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  RawBodyRequest,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { UserWithSecrets } from "@reactive-resume/dto";
import type { Request } from "express";

import { JwtGuard } from "../auth/guards/jwt.guard";
import { CreditsService } from "../credits/credits.service";
import { User } from "../user/decorators/user.decorator";
import { StripeService } from "./stripe.service";

class CreatePaymentDto {
  priceId: string; // ✅ Use Stripe price ID instead of credits
  currency?: string = "brl";
}

class CreatePaymentLegacyDto {
  credits: number; // ✅ Keep for backward compatibility
  currency?: string = "brl";
}

class CreatePaymentIntentDto {
  amount: number;
  currency?: string = "brl";
  description?: string;
}

@ApiTags("Stripe")
@Controller("stripe")
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
    private readonly creditsService: CreditsService,
    private readonly configService: ConfigService,
  ) {}

  @Get("packages")
  @ApiOperation({ summary: "Get available credit packages" })
  @ApiResponse({ status: 200, description: "Returns available credit packages" })
  async getPackages() {
    return await this.stripeService.getCreditPackages();
  }

  @Post("create-payment-intent")
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: "Create Stripe PaymentIntent for credit purchase" })
  @ApiResponse({ status: 200, description: "PaymentIntent created successfully" })
  async createPaymentIntent(
    @Body() dto: CreatePaymentIntentDto,
    @User() user: UserWithSecrets,
  ): Promise<{ clientSecret: string; paymentIntentId: string }> {
    const correlationID = `RR_${user.id}_${Date.now()}`;

    const payment = await this.stripeService.createPayment({
      correlationID,
      value: dto.amount,
      currency: dto.currency ?? "brl",
      description: dto.description,
      customer: {
        name: user.name,
        email: user.email,
      },
    });

    // Store payment in database for tracking
    await this.creditsService.createPayment({
      userId: user.id,
      correlationID,
      amount: dto.amount,
      credits: Math.floor(dto.amount / 10), // 10 cents = 1 credit
      provider: "stripe",
      status: "pending",
      metadata: {
        paymentIntentId: payment.paymentIntent.id,
        currency: dto.currency ?? "brl",
      },
    });

    return {
      clientSecret: payment.paymentIntent.clientSecret,
      paymentIntentId: payment.paymentIntent.id,
    };
  }

  @Post("create-payment")
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: "Create payment using Stripe Price ID" })
  @ApiResponse({ status: 200, description: "Payment created successfully" })
  async createPayment(
    @Body() dto: CreatePaymentDto,
    @User() user: UserWithSecrets,
  ): Promise<{ clientSecret: string; paymentIntentId: string; amount: number; priceId: string }> {
    // Get packages and validate price ID
    const packages = await this.stripeService.getCreditPackages();
    const selectedPackage = packages.find((p) => p.priceId === dto.priceId);

    if (!selectedPackage) {
      throw new Error("Invalid price ID");
    }

    // Validate currency
    if (selectedPackage.currency.toLowerCase() !== (dto.currency ?? "brl").toLowerCase()) {
      throw new Error("Currency mismatch");
    }

    const correlationID = `RR_${user.id}_${Date.now()}`;

    const payment = await this.stripeService.createPayment({
      correlationID,
      value: selectedPackage.price,
      currency: selectedPackage.currency,
      description: `${selectedPackage.name} - ${selectedPackage.credits} créditos`,
      customer: {
        name: user.name,
        email: user.email,
      },
    });

    // Store payment in database
    await this.creditsService.createPayment({
      userId: user.id,
      correlationID,
      amount: selectedPackage.price,
      credits: selectedPackage.credits,
      provider: "stripe",
      status: "pending",
      metadata: {
        paymentIntentId: payment.paymentIntent.id,
        priceId: dto.priceId,
        packageId: selectedPackage.id,
        currency: selectedPackage.currency,
      },
    });

    return {
      clientSecret: payment.paymentIntent.clientSecret,
      paymentIntentId: payment.paymentIntent.id,
      amount: selectedPackage.price,
      priceId: dto.priceId,
    };
  }

  @Post("create-payment-legacy")
  @UseGuards(JwtGuard)
  @ApiOperation({ summary: "Create payment for credit package (legacy - by credits)" })
  @ApiResponse({ status: 200, description: "Payment created successfully" })
  async createPaymentLegacy(
    @Body() dto: CreatePaymentLegacyDto,
    @User() user: UserWithSecrets,
  ): Promise<{ clientSecret: string; paymentIntentId: string; amount: number }> {
    const packages = await this.stripeService.getCreditPackages();
    const selectedPackage = packages.find((p) => p.credits === dto.credits);

    if (!selectedPackage) {
      throw new Error("Invalid credit package");
    }

    const correlationID = `RR_${user.id}_${Date.now()}`;

    const payment = await this.stripeService.createPayment({
      correlationID,
      value: selectedPackage.price,
      currency: dto.currency ?? "brl",
      description: `${selectedPackage.name} - ${selectedPackage.credits} créditos`,
      customer: {
        name: user.name,
        email: user.email,
      },
    });

    // Store payment in database
    await this.creditsService.createPayment({
      userId: user.id,
      correlationID,
      amount: selectedPackage.price,
      credits: selectedPackage.credits,
      provider: "stripe",
      status: "pending",
      metadata: {
        paymentIntentId: payment.paymentIntent.id,
        priceId: selectedPackage.priceId,
        packageId: selectedPackage.id,
        currency: dto.currency ?? "brl",
      },
    });

    return {
      clientSecret: payment.paymentIntent.clientSecret,
      paymentIntentId: payment.paymentIntent.id,
      amount: selectedPackage.price,
    };
  }

  @Post("webhook")
  @ApiOperation({ summary: "Handle Stripe webhook events" })
  @ApiResponse({ status: 200, description: "Webhook processed successfully" })
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers("stripe-signature") signature: string,
  ): Promise<{ received: boolean }> {
    if (!signature) {
      throw new Error("Missing stripe-signature header");
    }

    if (!req.rawBody) {
      throw new Error("Missing request body");
    }

    return this.stripeService.handleWebhook(req.rawBody, signature, this.creditsService);
  }

  @Get("config")
  @ApiOperation({ summary: "Get Stripe public configuration" })
  @ApiResponse({ status: 200, description: "Returns Stripe public key" })
  getConfig() {
    return {
      publishableKey: this.configService.get<string>("STRIPE_PUBLISHABLE_KEY"),
    };
  }
}
