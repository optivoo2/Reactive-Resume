import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient } from "@woovi/node-sdk";

type PixCharge = {
  correlationID: string;
  value: number; // in cents
  comment?: string;
  customer?: {
    name: string;
    email?: string;
    taxID?: string;
    phone?: string;
  };
};

type PixChargeResponse = {
  charge: {
    id: string;
    correlationID: string;
    brCode: string;
    invoiceUrl: string;
    qrCode: {
      encodedImage: string;
      payload: string;
    };
    status: string;
    value: number;
  };
};

@Injectable()
export class OpenPixService {
  private readonly logger = new Logger(OpenPixService.name);
  private readonly client: Record<string, unknown>;

  constructor(private readonly configService: ConfigService) {
    const appId = this.configService.get<string>("OPENPIX_APP_ID");
    if (!appId) {
      this.logger.warn("OPENPIX_APP_ID not configured");
    }
    this.client = createClient({ appId: appId ?? "" });
  }

  /**
   * Create a PIX charge with automatic QR code generation
   */
  async createPixCharge(data: PixCharge): Promise<PixChargeResponse> {
    try {
      this.logger.log(`Creating PIX charge for correlation ${data.correlationID}`);

      const response = await this.client.charge.create({
        correlationID: data.correlationID,
        value: data.value,
        comment: data.comment ?? "Credit purchase - Reactive Resume",
        customer: data.customer
          ? {
              name: data.customer.name,
              email: data.customer.email,
              taxID: data.customer.taxID?.replace(/\D/g, ""), // Remove non-numeric
              phone: data.customer.phone?.replace(/\D/g, ""), // Remove non-numeric
            }
          : undefined,
      });

      this.logger.log(`PIX charge created successfully: ${response.charge.id}`);

      return {
        charge: {
          id: response.charge.id,
          correlationID: response.charge.correlationID,
          brCode: response.charge.brCode,
          invoiceUrl: response.charge.invoiceUrl,
          qrCode: {
            encodedImage: response.charge.qrCodeImage ?? "",
            payload: response.charge.brCode,
          },
          status: response.charge.status ?? "WAITING",
          value: response.charge.value,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to create PIX charge: ${error.message}`, error.stack);
      throw new Error(`PIX charge creation failed: ${error.message}`);
    }
  }

  /**
   * Get charge status
   */
  async getChargeStatus(correlationID: string): Promise<{ status: string; paid: boolean }> {
    try {
      const response = await this.client.charge.get({ correlationID });
      return {
        status: response.charge.status,
        paid: response.charge.status === "COMPLETED",
      };
    } catch (error) {
      this.logger.error(`Failed to get charge status: ${error.message}`);
      throw new Error(`Failed to get charge status: ${error.message}`);
    }
  }

  /**
   * Setup webhook handler for automatic payment confirmation
   */
  getWebhookHandler(creditsService: Record<string, unknown>): Record<string, unknown> {
    return this.client.webhook.handler({
      onChargeCompleted: async (payload: Record<string, unknown>) => {
        this.logger.log(`PIX payment completed: ${payload.charge.correlationID}`);

        try {
          // Confirm payment and add credits automatically
          await creditsService.confirmPayment(payload.charge.correlationID);
          this.logger.log(`Credits added for payment: ${payload.charge.correlationID}`);
        } catch (error) {
          this.logger.error(`Failed to process completed payment: ${error.message}`);
        }

        return { received: true };
      },
      onChargeExpired: (payload: Record<string, unknown>) => {
        this.logger.log(`PIX payment expired: ${payload.charge.correlationID}`);

        // Mark payment as expired (optional - for analytics)
        try {
          // You could implement an expiry handler here if needed
        } catch (error) {
          this.logger.error(`Failed to process expired payment: ${error.message}`);
        }

        return { received: true };
      },
    });
  }

  /**
   * Generate a static PIX QR code for recurring payments
   */
  async createStaticPixQR(value?: number): Promise<{ qrCode: string; payload: string }> {
    try {
      const response = await this.client.pixQrCode.create({
        name: "Reactive Resume Credits",
        identifier: `RR_${Date.now()}`,
        value: value ?? undefined, // If null, customer can choose amount
        comment: "Credit purchase for Reactive Resume",
      });

      return {
        qrCode: response.pixQrCode.encodedImage,
        payload: response.pixQrCode.brCode,
      };
    } catch (error) {
      this.logger.error(`Failed to create static PIX QR: ${error.message}`);
      throw new Error(`Static PIX QR creation failed: ${error.message}`);
    }
  }

  /**
   * Create instant transfer (for refunds or withdrawals)
   */
  async createTransfer(data: {
    value: number;
    pixKey: string;
    description?: string;
  }): Promise<{ transactionId: string; status: string }> {
    try {
      const response = await this.client.transfer.create({
        value: data.value,
        toPixKey: data.pixKey,
        description: data.description ?? "Reactive Resume refund",
      });

      return {
        transactionId: response.transaction.correlationID,
        status: response.transaction.status,
      };
    } catch (error) {
      this.logger.error(`Failed to create transfer: ${error.message}`);
      throw new Error(`Transfer creation failed: ${error.message}`);
    }
  }
}
