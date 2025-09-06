import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import Stripe from "stripe";

import type { CreditsService } from "../credits/credits.service";

type StripePaymentData = {
  correlationID: string;
  value: number; // in cents (e.g., 1000 = $10.00 / R$ 10,00)
  currency: string;
  description?: string;
  customer?: {
    name: string;
    email: string;
    taxID?: string;
    phone?: string;
  };
};

type StripePaymentResponse = {
  paymentIntent: {
    id: string;
    clientSecret: string;
    status: string;
    amount: number;
    currency: string;
  };
};

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: Stripe;

  constructor(private readonly configService: ConfigService) {
    const secretKey = this.configService.get<string>("STRIPE_SECRET_KEY");

    if (!secretKey) {
      throw new Error("STRIPE_SECRET_KEY is required");
    }

    this.stripe = new Stripe(secretKey, {
      apiVersion: "2025-08-27.basil", // ✅ Using latest stable API version
      typescript: true,
    });

    this.logger.log("Stripe service initialized successfully");
  }

  /**
   * Create a PaymentIntent for credit purchase
   */
  async createPayment(data: StripePaymentData): Promise<StripePaymentResponse> {
    try {
      this.logger.log(`Creating Stripe PaymentIntent for correlation ${data.correlationID}`);

      const paymentIntent = await this.stripe.paymentIntents.create({
        amount: data.value,
        currency: data.currency.toLowerCase(),
        metadata: {
          correlationID: data.correlationID,
          type: "credit_purchase",
        },
        description: data.description ?? "Reactive Resume - Credit Purchase",
        ...(data.customer && {
          receipt_email: data.customer.email,
        }),
      });

      this.logger.log(`PaymentIntent created successfully: ${paymentIntent.id}`);

      return {
        paymentIntent: {
          id: paymentIntent.id,
          clientSecret: paymentIntent.client_secret ?? "",
          status: paymentIntent.status,
          amount: paymentIntent.amount,
          currency: paymentIntent.currency,
        },
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to create PaymentIntent: ${errorMessage}`);
      throw new Error(`Payment creation failed: ${errorMessage}`);
    }
  }

  /**
   * Get payment status
   */
  async getPaymentStatus(paymentIntentId: string): Promise<{ status: string; paid: boolean }> {
    try {
      const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

      return {
        status: paymentIntent.status,
        paid: paymentIntent.status === "succeeded",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to get payment status: ${errorMessage}`);
      throw new Error(`Failed to get payment status: ${errorMessage}`);
    }
  }

  /**
   * Setup webhook handler for automatic payment confirmation
   * Enhanced with better error handling and validation
   */
  async handleWebhook(
    body: Buffer,
    signature: string,
    creditsService: CreditsService,
  ): Promise<{ received: boolean }> {
    const endpointSecret = this.configService.get<string>("STRIPE_WEBHOOK_SECRET");

    if (!endpointSecret) {
      this.logger.error("STRIPE_WEBHOOK_SECRET not configured");
      throw new Error("STRIPE_WEBHOOK_SECRET is required");
    }

    let event: Stripe.Event;

    // ✅ Enhanced webhook signature validation
    try {
      event = this.stripe.webhooks.constructEvent(body, signature, endpointSecret);
      this.logger.log(`✅ Stripe webhook signature verified: ${event.type} (${event.id})`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown signature error";
      this.logger.error(`❌ Webhook signature verification failed: ${errorMessage}`);
      throw new Error(`Webhook verification failed: ${errorMessage}`);
    }

    // ✅ Enhanced event processing with better error handling
    try {
      switch (event.type) {
        case "payment_intent.succeeded": {
          const paymentIntent = event.data.object;
          const correlationID = paymentIntent.metadata.correlationID;
          const amount = paymentIntent.amount;

          if (!correlationID) {
            this.logger.error(`❌ No correlation ID found in PaymentIntent ${paymentIntent.id}`);
            return { received: true }; // Still acknowledge receipt
          }

          this.logger.log(`💳 Processing successful payment: ${correlationID} (${amount} cents)`);

          try {
            await creditsService.confirmPayment(correlationID);
            this.logger.log(`✅ Credits added successfully for payment: ${correlationID}`);
          } catch (creditError) {
            this.logger.error(`❌ Failed to add credits for ${correlationID}:`, creditError);
            // Re-throw to ensure webhook retry
            throw new Error(`Credit addition failed: ${creditError}`);
          }
          break;
        }

        case "payment_intent.payment_failed": {
          const paymentIntent = event.data.object;
          const correlationID = paymentIntent.metadata.correlationID;
          const lastError = paymentIntent.last_payment_error;

          this.logger.warn(`❌ Payment failed: ${correlationID || paymentIntent.id}`);
          this.logger.warn(`Failure reason: ${lastError?.message ?? "Unknown"}`);

          // TODO: Optionally notify user of payment failure
          break;
        }

        case "payment_intent.processing": {
          const paymentIntent = event.data.object;
          const correlationID = paymentIntent.metadata.correlationID;
          this.logger.log(`⏳ Payment processing: ${correlationID || paymentIntent.id}`);
          break;
        }

        default: {
          this.logger.log(`ℹ️ Unhandled Stripe event type: ${event.type}`);
        }
      }

      return { received: true };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown processing error";
      this.logger.error(`❌ Webhook processing failed for ${event.type}: ${errorMessage}`);
      throw new Error(`Webhook processing failed: ${errorMessage}`);
    }
  }

  /**
   * Create a customer for recurring payments (optional)
   */
  async createCustomer(data: {
    email: string;
    name?: string;
    taxID?: string;
    phone?: string;
  }): Promise<{ id: string; email: string }> {
    try {
      const customer = await this.stripe.customers.create({
        email: data.email,
        name: data.name,
        phone: data.phone,
        metadata: {
          taxID: data.taxID ?? "",
        },
      });

      return {
        id: customer.id,
        email: customer.email ?? "",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to create customer: ${errorMessage}`);
      throw new Error(`Customer creation failed: ${errorMessage}`);
    }
  }

  /**
   * Get credit packages with pricing - DYNAMIC from Stripe API
   */
  async getCreditPackages() {
    try {
      // Fetch prices for our credit packages product
      const prices = await this.stripe.prices.list({
        product: "prod_T0S7jHBOeYaZzH", // Reactive Resume Credits product ID
        active: true,
        limit: 10,
      });

      // Map Stripe prices to our credit package format
      const packages = prices.data
        .map((price) => {
          const { packageInfo } = this.getPricePackageMapping(price.unit_amount ?? 0);
          return {
            id: packageInfo.id,
            priceId: price.id, // ✅ Include Stripe price ID for payment processing
            name: packageInfo.name,
            credits: packageInfo.credits,
            price: price.unit_amount ?? 0,
            currency: price.currency,
            description: packageInfo.description,
            popular: packageInfo.popular,
            savings: packageInfo.savings,
          };
        })
        .sort((a, b) => a.price - b.price); // Sort by price ascending

      this.logger.log(`Fetched ${packages.length} credit packages from Stripe`);
      return packages;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to fetch credit packages from Stripe: ${errorMessage}`);

      // Fallback to prevent service failure
      return this.getFallbackCreditPackages();
    }
  }

  /**
   * Map Stripe price amounts to package information
   */
  private getPricePackageMapping(unitAmount: number) {
    const mappings = {
      1000: {
        // R$ 10.00
        id: "starter",
        name: "Pacote Iniciante",
        credits: 100,
        description: "Perfeito para começar",
        popular: false,
        savings: undefined,
      },
      4500: {
        // R$ 45.00
        id: "popular",
        name: "Pacote Popular",
        credits: 500,
        description: "Ideal para uso regular",
        popular: true,
        savings: "10%",
      },
      10_000: {
        // R$ 100.00
        id: "premium",
        name: "Pacote Premium",
        credits: 1200,
        description: "Para uso intensivo",
        popular: false,
        savings: "17%",
      },
      24_000: {
        // R$ 240.00
        id: "enterprise",
        name: "Pacote Empresarial",
        credits: 3000,
        description: "Para grandes volumes",
        popular: false,
        savings: "20%",
      },
    };

    if (!(unitAmount in mappings)) {
      // Default fallback for unknown price amounts
      return {
        packageInfo: {
          id: `custom_${unitAmount}`,
          name: `Pacote Personalizado`,
          credits: Math.floor(unitAmount / 10), // 10 cents = 1 credit
          description: "Pacote personalizado",
          popular: false,
          savings: undefined,
        },
      };
    }

    const packageInfo = mappings[unitAmount as keyof typeof mappings];
    return { packageInfo };
  }

  /**
   * Fallback credit packages if Stripe API fails
   */
  private getFallbackCreditPackages() {
    this.logger.warn("Using fallback credit packages due to Stripe API failure");
    return [
      {
        id: "starter",
        priceId: "price_1S4RDYPOMB7hOK524KYtuWiT",
        name: "Pacote Iniciante",
        credits: 100,
        price: 1000,
        currency: "brl",
        description: "Perfeito para começar",
        popular: false,
      },
      {
        id: "popular",
        priceId: "price_1S4RDaPOMB7hOK522l42hMfs",
        name: "Pacote Popular",
        credits: 500,
        price: 4500,
        currency: "brl",
        description: "Ideal para uso regular",
        popular: true,
        savings: "10%",
      },
      {
        id: "premium",
        priceId: "price_1S4RDbPOMB7hOK52sssG2QhV",
        name: "Pacote Premium",
        credits: 1200,
        price: 10_000,
        currency: "brl",
        description: "Para uso intensivo",
        popular: false,
        savings: "17%",
      },
      {
        id: "enterprise",
        priceId: "price_1S4RDbPOMB7hOK523L5zqaYw",
        name: "Pacote Empresarial",
        credits: 3000,
        price: 24_000,
        currency: "brl",
        description: "Para grandes volumes",
        popular: false,
        savings: "20%",
      },
    ];
  }
}
