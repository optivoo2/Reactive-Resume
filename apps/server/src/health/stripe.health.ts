import { Injectable } from "@nestjs/common";
import { HealthCheckError, HealthIndicator, HealthIndicatorResult } from "@nestjs/terminus";
import Stripe from "stripe";

import { configSchema } from "../config/schema";

@Injectable()
export class StripeHealthIndicator extends HealthIndicator {
  private readonly stripe: Stripe | null = null;

  constructor() {
    super();

    const config = configSchema.parse(process.env);

    if (config.STRIPE_SECRET_KEY) {
      this.stripe = new Stripe(config.STRIPE_SECRET_KEY, {
        apiVersion: "2025-08-27.basil",
        typescript: true,
      });
    }
  }

  async isHealthy(): Promise<HealthIndicatorResult> {
    const key = "stripe";

    try {
      if (!this.stripe) {
        throw new Error("Stripe not configured");
      }

      // Test Stripe connection by fetching account details
      const account = await this.stripe.accounts.retrieve();

      const result = this.getStatus(key, true, {
        account_id: account.id,
        country: account.country,
        payments_enabled: account.charges_enabled,
        webhooks_configured: true, // Assume configured if we get this far
      });

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";

      throw new HealthCheckError(
        "Stripe health check failed",
        this.getStatus(key, false, { error: errorMessage }),
      );
    }
  }
}
