import { ApiProperty } from "@nestjs/swagger";
import { TransactionType } from "@prisma/client";
import { IsEnum, IsInt, IsObject, IsOptional, IsString, Min } from "class-validator";

export class DeductCreditsDto {
  @ApiProperty({ description: "Amount of credits to deduct", minimum: 1 })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({ description: "Type of transaction", enum: TransactionType })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ description: "Description of the transaction" })
  @IsString()
  description: string;

  @ApiProperty({ description: "Optional metadata", required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class AddCreditsDto {
  @ApiProperty({ description: "User ID to add credits to", required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: "Amount of credits to add", minimum: 1 })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({ description: "Type of transaction", enum: TransactionType })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ description: "Description of the transaction" })
  @IsString()
  description: string;

  @ApiProperty({ description: "Optional metadata", required: false })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
