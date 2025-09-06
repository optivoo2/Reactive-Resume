import { BadRequestException, Injectable } from "@nestjs/common";
import { TransactionType } from "@prisma/client";
import { PrismaService } from "nestjs-prisma";

export type CreditCosts = {
  CREATE_RESUME: number;
  PREMIUM_TEMPLATE: number;
  AI_IMPROVE_TEXT: number;
  AI_TRANSLATE: number;
  EXPORT_DOCX: number;
  REMOVE_WATERMARK: number;
  CUSTOM_DOMAIN: number;
};

@Injectable()
export class CreditsService {
  private readonly CREDIT_COSTS: CreditCosts = {
    CREATE_RESUME: 1,
    PREMIUM_TEMPLATE: 2,
    AI_IMPROVE_TEXT: 1,
    AI_TRANSLATE: 2,
    EXPORT_DOCX: 3,
    REMOVE_WATERMARK: 5,
    CUSTOM_DOMAIN: 10,
  };

  private readonly FREE_RESUME_LIMIT = 1;

  constructor(private prisma: PrismaService) {}

  async getUserCredits(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });
    return user?.credits ?? 0;
  }

  async hasEnoughCredits(userId: string, cost: number): Promise<boolean> {
    const credits = await this.getUserCredits(userId);
    return credits >= cost;
  }

  async deductCredits(
    userId: string,
    amount: number,
    type: TransactionType,
    description: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user || user.credits < amount) {
      throw new BadRequestException("Créditos insuficientes");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { credits: { decrement: amount } },
      }),
      this.prisma.creditTransaction.create({
        data: {
          userId,
          amount: -amount,
          balance: user.credits - amount,
          type,
          description,
          metadata,
        },
      }),
    ]);
  }

  async addCredits(
    userId: string,
    amount: number,
    type: TransactionType,
    description: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    if (!user) {
      throw new BadRequestException("Usuário não encontrado");
    }

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: {
          credits: { increment: amount },
          totalEarnedCredits: { increment: amount },
        },
      }),
      this.prisma.creditTransaction.create({
        data: {
          userId,
          amount,
          balance: user.credits + amount,
          type,
          description,
          metadata,
        },
      }),
    ]);
  }

  async canCreateFreeResume(userId: string): Promise<boolean> {
    const resumeCount = await this.prisma.resume.count({
      where: { userId },
    });
    return resumeCount < this.FREE_RESUME_LIMIT;
  }

  async processReferral(referredUserId: string, referralCode: string): Promise<void> {
    const referrer = await this.prisma.user.findUnique({
      where: { referralCode },
    });

    if (!referrer) {
      return; // Invalid referral code, but don't block registration
    }

    // Give credits to both users
    await Promise.all([
      this.addCredits(referrer.id, 3, TransactionType.REFERRAL_BONUS, "Bônus por indicação", {
        referredUserId,
      }),
      this.addCredits(
        referredUserId,
        2,
        TransactionType.REFERRAL_BONUS,
        "Bônus de boas-vindas por indicação",
        { referrerId: referrer.id },
      ),
    ]);

    // Update the referred user's referredBy field
    await this.prisma.user.update({
      where: { id: referredUserId },
      data: { referredBy: referralCode },
    });
  }

  async getTransactionHistory(userId: string, limit = 20) {
    return this.prisma.creditTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  getCreditCosts(): CreditCosts {
    return this.CREDIT_COSTS;
  }
}
