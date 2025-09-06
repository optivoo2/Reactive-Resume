import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Logger,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { User as UserEntity } from "@prisma/client";

import { TwoFactorGuard } from "../auth/guards/two-factor.guard";
import { User } from "../user/decorators/user.decorator";
import { CreatePaymentDto } from "./dto/payment.dto";
import { PaymentService } from "./payment.service";

@ApiTags("Payment")
@Controller("payment")
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(private readonly paymentService: PaymentService) {}

  @Get("packages")
  @ApiOperation({ summary: "Get available credit packages" })
  @ApiResponse({ status: 200, description: "Returns credit packages" })
  getPackages() {
    return this.paymentService.getCreditPackages();
  }

  @Post("create")
  @UseGuards(TwoFactorGuard)
  @ApiOperation({ summary: "Create payment intent for credit purchase" })
  @ApiResponse({ status: 200, description: "Payment intent created" })
  @ApiResponse({ status: 400, description: "Invalid package" })
  async createPayment(@User() user: UserEntity, @Body() createPaymentDto: CreatePaymentDto) {
    try {
      const result = await this.paymentService.createPaymentIntent(
        user.id,
        createPaymentDto.packageId,
        createPaymentDto.paymentMethod,
      );
      return result;
    } catch (error) {
      this.logger.error("Payment creation failed", error);
      throw new BadRequestException("Falha ao criar pagamento");
    }
  }

  @Post("webhook/:provider")
  @ApiOperation({ summary: "Handle payment provider webhooks" })
  @ApiResponse({ status: 200, description: "Webhook processed" })
  async handleWebhook(
    @Param("provider") provider: string,
    @Body() payload: Record<string, unknown>,
    @Headers("x-webhook-signature") _signature?: string,
  ) {
    this.logger.log(`Received webhook from ${provider}`);

    try {
      // TODO: Verify webhook signature based on provider
      await this.paymentService.processWebhook(provider, payload);
      return { received: true };
    } catch (error) {
      this.logger.error(`Webhook processing failed for ${provider}`, error);
      throw new BadRequestException("Webhook processing failed");
    }
  }

  @Get("history")
  @UseGuards(TwoFactorGuard)
  @ApiOperation({ summary: "Get user payment history" })
  @ApiResponse({ status: 200, description: "Returns payment history" })
  async getPaymentHistory(@User() user: UserEntity) {
    return this.paymentService.getUserPaymentHistory(user.id);
  }

  @Get("status/:paymentId")
  @UseGuards(TwoFactorGuard)
  @ApiOperation({ summary: "Check payment status" })
  @ApiResponse({ status: 200, description: "Returns payment status" })
  async getPaymentStatus(@User() user: UserEntity, @Param("paymentId") paymentId: string) {
    return this.paymentService.getPaymentStatus(user.id, paymentId);
  }
}
