import { BadRequestException, Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { Prisma, User as UserEntity } from "@prisma/client";

import { TwoFactorGuard } from "../auth/guards/two-factor.guard";
import { User } from "../user/decorators/user.decorator";
import { CreditsService } from "./credits.service";
import { AddCreditsDto, DeductCreditsDto } from "./dto/credits.dto";

@ApiTags("Credits")
@Controller("credits")
@UseGuards(TwoFactorGuard)
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get()
  @ApiOperation({ summary: "Get user credits balance" })
  @ApiResponse({ status: 200, description: "Returns user credits balance" })
  async getBalance(@User() user: UserEntity) {
    const credits = await this.creditsService.getUserCredits(user.id);
    return {
      credits,
      costs: this.creditsService.getCreditCosts(),
    };
  }

  @Get("transactions")
  @ApiOperation({ summary: "Get user credit transaction history" })
  @ApiResponse({ status: 200, description: "Returns transaction history" })
  async getTransactions(@User() user: UserEntity) {
    return this.creditsService.getTransactionHistory(user.id);
  }

  @Post("deduct")
  @ApiOperation({ summary: "Deduct credits for an action" })
  @ApiResponse({ status: 200, description: "Credits deducted successfully" })
  @ApiResponse({ status: 400, description: "Insufficient credits" })
  async deductCredits(@User() user: UserEntity, @Body() deductCreditsDto: DeductCreditsDto) {
    const hasCredits = await this.creditsService.hasEnoughCredits(user.id, deductCreditsDto.amount);

    if (!hasCredits) {
      throw new BadRequestException("Créditos insuficientes");
    }

    await this.creditsService.deductCredits(
      user.id,
      deductCreditsDto.amount,
      deductCreditsDto.type,
      deductCreditsDto.description,
      deductCreditsDto.metadata as Prisma.InputJsonValue,
    );

    return {
      success: true,
      newBalance: await this.creditsService.getUserCredits(user.id),
    };
  }

  @Post("add")
  @ApiOperation({ summary: "Add credits to user account (admin only)" })
  @ApiResponse({ status: 200, description: "Credits added successfully" })
  async addCredits(@User() user: UserEntity, @Body() addCreditsDto: AddCreditsDto) {
    // TODO: Add admin guard here
    await this.creditsService.addCredits(
      addCreditsDto.userId ?? user.id,
      addCreditsDto.amount,
      addCreditsDto.type,
      addCreditsDto.description,
      addCreditsDto.metadata as Prisma.InputJsonValue,
    );

    return {
      success: true,
      newBalance: await this.creditsService.getUserCredits(addCreditsDto.userId ?? user.id),
    };
  }

  @Get("referral-code")
  @ApiOperation({ summary: "Get user referral code" })
  @ApiResponse({ status: 200, description: "Returns user referral code" })
  getReferralCode(@User() user: UserEntity) {
    return {
      referralCode: user.referralCode,
      referralLink: `${process.env.PUBLIC_URL}/auth/register?ref=${user.referralCode}`,
    };
  }
}
