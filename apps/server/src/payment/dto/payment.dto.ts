import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsString } from "class-validator";

export enum PaymentMethod {
  PIX = "pix",
  CREDIT_CARD = "card",
  BOLETO = "boleto",
}

export class CreatePaymentDto {
  @ApiProperty({ description: "Credit package ID" })
  @IsString()
  packageId: string;

  @ApiProperty({
    description: "Payment method",
    enum: PaymentMethod,
    default: PaymentMethod.PIX,
  })
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod = PaymentMethod.PIX;
}

export class WebhookDto {
  @ApiProperty({ description: "Webhook payload from payment provider" })
  payload: Record<string, unknown>;
}
