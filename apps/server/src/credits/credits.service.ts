import { BadRequestException, Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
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
    metadata?: Prisma.InputJsonValue,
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
    metadata?: Prisma.InputJsonValue,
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

  async createPendingPayment(data: {
    userId: string;
    correlationID: string;
    credits: number;
    amount: number;
    provider: string;
    paymentMethod: string;
  }): Promise<void> {
    await this.prisma.payment.create({
      data: {
        userId: data.userId,
        amount: data.amount,
        credits: data.credits,
        provider: data.provider,
        status: "PENDING",
        transactionId: data.correlationID,
        metadata: {
          paymentMethod: data.paymentMethod,
          correlationID: data.correlationID,
        },
      },
    });
  }

  async createPayment(data: {
    userId: string;
    correlationID: string;
    credits: number;
    amount: number;
    provider: string;
    status: string;
    metadata?: Record<string, unknown>;
  }): Promise<void> {
    await this.prisma.payment.create({
      data: {
        userId: data.userId,
        amount: data.amount,
        credits: data.credits,
        provider: data.provider,
        status: data.status.toUpperCase(),
        transactionId: data.correlationID,
        metadata: (data.metadata ?? null) as any,
      },
    });
  }

  async confirmPayment(correlationID: string): Promise<void> {
    const payment = await this.prisma.payment.findFirst({
      where: {
        transactionId: correlationID,
        status: "PENDING",
      },
    });

    if (!payment) {
      throw new BadRequestException("Pagamento não encontrado ou já processado");
    }

    // Get current user credits for transaction balance calculation
    const user = await this.prisma.user.findUnique({
      where: { id: payment.userId },
      select: { credits: true },
    });

    if (!user) {
      throw new BadRequestException("Usuário não encontrado");
    }

    await this.prisma.$transaction([
      this.prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "COMPLETED",
          updatedAt: new Date(),
        },
      }),
      // Add credits to user
      this.prisma.user.update({
        where: { id: payment.userId },
        data: {
          credits: { increment: payment.credits },
          totalEarnedCredits: { increment: payment.credits },
        },
      }),
      // Create transaction record
      this.prisma.creditTransaction.create({
        data: {
          userId: payment.userId,
          amount: payment.credits,
          balance: user.credits + payment.credits,
          type: TransactionType.PURCHASE,
          description: `Compra de ${payment.credits} créditos via PIX`,
          metadata: {
            paymentId: payment.id,
            correlationID,
            provider: payment.provider,
          },
        },
      }),
    ]);
  }
}
