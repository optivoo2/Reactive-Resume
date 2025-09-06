import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClient } from "@woovi/node-sdk";
import type {
  CreatePayload as ChargeCreatePayload,
  CreateResponse as ChargeCreateResponse,
} from "@woovi/node-sdk/dist/clients/charge/create/types";
import type {
  GetPayload as ChargeGetPayload,
  GetResponse as ChargeGetResponse,
} from "@woovi/node-sdk/dist/clients/charge/get/types";
import type {
  CreatePayload as PixQrCodeCreatePayload,
  CreateResponse as PixQrCodeCreateResponse,
} from "@woovi/node-sdk/dist/clients/pix-qr-code/create/types";
import type {
  CreatePayload as TransferCreatePayload,
  CreateResponse as TransferCreateResponse,
} from "@woovi/node-sdk/dist/clients/transfer/create/types";
import type {
  WebhookRegistrationConfig,
  WebhooksHandler,
} from "@woovi/node-sdk/dist/clients/webhook/handler/types";

// Define webhook payload types
// eslint-disable-next-line unused-imports/no-unused-vars
type WebhookChargePayload = {
  charge?: {
    correlationID?: string;
    globalID?: string;
    status?: string;
    value?: number;
  };
  pix?: {
    charge?: {
      correlationID?: string;
    };
  };
};

type ChargeResponseWithOptionalFields = {
  charge: {
    correlationID: string;
    value: number;
    brCode?: string;
    paymentLinkUrl?: string;
    qrCodeImage?: string;
    status?: string;
    globalID?: string;
  };
};

type PixQrCodeResponseWithOptionalFields = {
  pixQrCode: {
    qrCodeImage?: string;
    brCode?: string;
  };
};

import type { CreditsService } from "../credits/credits.service";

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
  private readonly client: ReturnType<typeof createClient>;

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

      const createPayload: ChargeCreatePayload = {
        correlationID: data.correlationID,
        value: data.value,
        comment: data.comment ?? "Credit purchase - Reactive Resume",
        customer: data.customer?.taxID
          ? {
              name: data.customer.name,
              email: data.customer.email,
              taxID: data.customer.taxID.replace(/\D/g, ""), // Remove non-numeric
              phone: data.customer.phone?.replace(/\D/g, ""), // Remove non-numeric
            }
          : undefined,
      };

      const response: ChargeCreateResponse = await this.client.charge.create(createPayload);

      const chargeResponse = response as ChargeResponseWithOptionalFields;
      this.logger.log(
        `PIX charge created successfully: ${chargeResponse.charge.globalID ?? response.charge.correlationID}`,
      );

      return {
        charge: {
          id: chargeResponse.charge.globalID ?? response.charge.correlationID,
          correlationID: response.charge.correlationID,
          brCode: chargeResponse.charge.brCode ?? "",
          invoiceUrl: chargeResponse.charge.paymentLinkUrl ?? "",
          qrCode: {
            encodedImage: chargeResponse.charge.qrCodeImage ?? "",
            payload: chargeResponse.charge.brCode ?? "",
          },
          status: chargeResponse.charge.status ?? "ACTIVE",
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
      // Note: OpenPix API uses charge ID, not correlationID for get operation
      // You may need to store the charge ID when creating charges for status lookup
      const getPayload: ChargeGetPayload = { id: correlationID };
      const response: ChargeGetResponse = await this.client.charge.get(getPayload);
      const charge = response.charge as { status?: string };
      return {
        status: charge.status ?? "ACTIVE",
        paid: charge.status === "COMPLETED",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to get charge status: ${errorMessage}`);
      throw new Error(`Failed to get charge status: ${errorMessage}`);
    }
  }

  /**
   * Setup webhook handler for automatic payment confirmation
   */
  getWebhookHandler(creditsService: CreditsService): WebhooksHandler {
    const config: WebhookRegistrationConfig = {
      onChargeCompleted: async (payload: unknown) => {
        this.logger.log(`PIX payment completed: ${(payload as any)?.charge?.correlationID ?? "unknown"}`);

        try {
          // Confirm payment and add credits automatically
          const correlationID = (payload as any)?.charge?.correlationID ?? (payload as any)?.pix?.charge?.correlationID;
          if (correlationID) {
            await creditsService.confirmPayment(correlationID);
            this.logger.log(`Credits added for payment: ${correlationID}`);
          } else {
            this.logger.error("No correlation ID found in webhook payload");
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : "Unknown error";
          this.logger.error(`Failed to process completed payment: ${errorMessage}`);
        }

        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
      onChargeExpired: (payload: unknown) => {
        const correlationID = (payload as any)?.charge?.correlationID ?? (payload as any)?.pix?.charge?.correlationID;
        this.logger.log(`PIX payment expired: ${correlationID ?? "unknown"}`);

        // Mark payment as expired (optional - for analytics)
        // You could implement an expiry handler here if needed

        return new Response(JSON.stringify({ received: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    };

    return this.client.webhook.handler(config);
  }

  /**
   * Generate a static PIX QR code for recurring payments
   */
  async createStaticPixQR(value?: number): Promise<{ qrCode: string; payload: string }> {
    try {
      const createPayload: PixQrCodeCreatePayload = {
        name: "Reactive Resume Credits",
        correlationID: `RR_${Date.now()}`,
        value: value ?? undefined, // If nullish, customer can choose amount
        comment: "Credit purchase for Reactive Resume",
      };

      const response: PixQrCodeCreateResponse = await this.client.pixQrCode.create(createPayload);
      const qrCodeResponse = response as PixQrCodeResponseWithOptionalFields;

      return {
        qrCode: qrCodeResponse.pixQrCode.qrCodeImage ?? "",
        payload: qrCodeResponse.pixQrCode.brCode ?? "",
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to create static PIX QR: ${errorMessage}`);
      throw new Error(`Static PIX QR creation failed: ${errorMessage}`);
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
      const createPayload: TransferCreatePayload = {
        value: data.value,
        fromPixKey: "", // This needs to be set based on your account configuration
        toPixKey: data.pixKey,
      };

      const response: TransferCreateResponse = await this.client.transfer.create(createPayload);

      return {
        transactionId: response.transaction.correlationID || "",
        status: "COMPLETED", // Transfer API doesn't return status, assume completed if successful
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      this.logger.error(`Failed to create transfer: ${errorMessage}`);
      throw new Error(`Transfer creation failed: ${errorMessage}`);
    }
  }
}
