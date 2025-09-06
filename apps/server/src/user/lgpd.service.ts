/**
 * LGPD Compliance Service
 * Handles Brazilian General Data Protection Law (LGPD) requirements
 * - Data deletion (Right to be forgotten)
 * - Data export (Data portability)
 * - Data access (Right to information)
 */

import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { PrismaService } from "nestjs-prisma";

export type UserDataExport = {
  userData: {
    id: string;
    name: string;
    email: string;
    username: string;
    locale: string;
    createdAt: Date;
    updatedAt: Date;
    credits: number;
    totalEarnedCredits: number;
    referralCode: string;
    referredBy?: string;
  };
  resumes: {
    id: string;
    title: string;
    slug: string;
    data: unknown;
    visibility: string;
    isPremium: boolean;
    templateType: string;
    hasWatermark: boolean;
    createdAt: Date;
    updatedAt: Date;
    statistics?: {
      views: number;
      downloads: number;
    };
  }[];
  creditTransactions: {
    id: string;
    amount: number;
    balance: number;
    type: string;
    description: string;
    createdAt: Date;
    metadata?: unknown;
  }[];
  payments: {
    id: string;
    amount: number;
    credits: number;
    provider: string;
    status: string;
    createdAt: Date;
  }[];
  exportMetadata: {
    exportedAt: string;
    exportedBy: string;
    legalBasis: string;
    retentionPolicy: string;
    contactInfo: string;
  };
};

export type DataDeletionResult = {
  success: boolean;
  deletedData: {
    resumes: number;
    creditTransactions: number;
    payments: number;
    userAccount: boolean;
  };
  deletionTimestamp: string;
  legalBasis: string;
};

@Injectable()
export class LgpdService {
  private readonly logger = new Logger(LgpdService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * LGPD Article 18, V - Right to data portability
   * Export all user data in a structured format
   */
  async exportUserData(userId: string): Promise<UserDataExport> {
    this.logger.log(`LGPD: Starting data export for user ${userId}`);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        resumes: {
          include: {
            statistics: true,
          },
        },
        creditTransactions: {
          orderBy: { createdAt: "desc" },
        },
        secrets: false, // Never export sensitive data
      },
    });

    if (!user) {
      throw new NotFoundException(`User not found for data export: ${userId}`);
    }

    // Get payment records separately to avoid sensitive data
    const payments = await this.prisma.payment.findMany({
      where: { userId },
      select: {
        id: true,
        amount: true,
        credits: true,
        provider: true,
        status: true,
        createdAt: true,
        // Exclude sensitive payment metadata
      },
      orderBy: { createdAt: "desc" },
    });

    const exportData: UserDataExport = {
      userData: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        locale: user.locale,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        credits: user.credits,
        totalEarnedCredits: user.totalEarnedCredits,
        referralCode: user.referralCode,
        referredBy: user.referredBy ?? undefined,
      },
      resumes: user.resumes.map((resume) => ({
        id: resume.id,
        title: resume.title,
        slug: resume.slug,
        data: resume.data,
        visibility: resume.visibility,
        isPremium: resume.isPremium,
        templateType: resume.templateType,
        hasWatermark: resume.hasWatermark,
        createdAt: resume.createdAt,
        updatedAt: resume.updatedAt,
        statistics: resume.statistics
          ? {
              views: resume.statistics.views,
              downloads: resume.statistics.downloads,
            }
          : undefined,
      })),
      creditTransactions: user.creditTransactions.map((transaction) => ({
        id: transaction.id,
        amount: transaction.amount,
        balance: transaction.balance,
        type: transaction.type,
        description: transaction.description,
        createdAt: transaction.createdAt,
        metadata: transaction.metadata,
      })),
      payments,
      exportMetadata: {
        exportedAt: new Date().toISOString(),
        exportedBy: userId,
        legalBasis: "LGPD Art. 18, V - Direito à portabilidade dos dados",
        retentionPolicy: "Dados exportados conforme política de retenção",
        contactInfo: "lgpd@reactiveresume.com.br",
      },
    };

    this.logger.log(`LGPD: Data export completed for user ${userId}`);
    return exportData;
  }

  /**
   * LGPD Article 18, VI - Right to deletion (Right to be forgotten)
   * Permanently delete all user data from the system
   */
  async deleteUserData(userId: string, reason = "User request"): Promise<DataDeletionResult> {
    this.logger.log(`LGPD: Starting data deletion for user ${userId}. Reason: ${reason}`);

    try {
      // Use a transaction to ensure all-or-nothing deletion
      const result = await this.prisma.$transaction(async (prisma) => {
        // 1. Count what we're about to delete (for reporting)
        const resumeCount = await prisma.resume.count({ where: { userId } });
        const creditTransactionCount = await prisma.creditTransaction.count({ where: { userId } });
        const paymentCount = await prisma.payment.count({ where: { userId } });

        // 2. Delete resume statistics first (foreign key constraint)
        await prisma.statistics.deleteMany({
          where: {
            resume: {
              userId,
            },
          },
        });

        // 3. Delete all user resumes
        await prisma.resume.deleteMany({
          where: { userId },
        });

        // 4. Delete credit transaction history
        await prisma.creditTransaction.deleteMany({
          where: { userId },
        });

        // 5. Delete payment records
        await prisma.payment.deleteMany({
          where: { userId },
        });

        // 6. Delete user secrets (passwords, tokens, etc.)
        await prisma.secrets.deleteMany({
          where: { userId },
        });

        // 7. Finally, delete the user account
        const deletedUser = await prisma.user.delete({
          where: { id: userId },
        });

        return {
          resumeCount,
          creditTransactionCount,
          paymentCount,
          userDeleted: !!deletedUser,
        };
      });

      const deletionResult: DataDeletionResult = {
        success: true,
        deletedData: {
          resumes: result.resumeCount,
          creditTransactions: result.creditTransactionCount,
          payments: result.paymentCount,
          userAccount: result.userDeleted,
        },
        deletionTimestamp: new Date().toISOString(),
        legalBasis: "LGPD Art. 18, VI - Direito à eliminação dos dados pessoais",
      };

      this.logger.log(
        `LGPD: Data deletion completed for user ${userId}. ` +
          `Deleted: ${result.resumeCount} resumes, ${result.creditTransactionCount} transactions, ` +
          `${result.paymentCount} payments, 1 user account`,
      );

      return deletionResult;
    } catch (error) {
      this.logger.error(`LGPD: Data deletion failed for user ${userId}`, error);
      throw new Error(`Failed to delete user data: ${error.message}`);
    }
  }

  /**
   * LGPD Article 18, II - Right to access personal data
   * Get summary of personal data stored about a user
   */
  async getUserDataSummary(userId: string) {
    this.logger.log(`LGPD: Generating data summary for user ${userId}`);

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        locale: true,
        createdAt: true,
        updatedAt: true,
        credits: true,
        totalEarnedCredits: true,
        _count: {
          select: {
            resumes: true,
            creditTransactions: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${userId}`);
    }

    const paymentCount = await this.prisma.payment.count({
      where: { userId },
    });

    const lastActivity = await this.prisma.resume.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: { updatedAt: true },
    });

    return {
      personalData: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        locale: user.locale,
        accountCreated: user.createdAt,
        lastUpdated: user.updatedAt,
        lastActivity: lastActivity?.updatedAt,
      },
      dataVolume: {
        resumesCount: user._count.resumes,
        creditTransactionsCount: user._count.creditTransactions,
        paymentsCount: paymentCount,
      },
      credits: {
        current: user.credits,
        totalEarned: user.totalEarnedCredits,
      },
      dataProcessing: {
        purposes: [
          "Fornecer serviços de criação de currículo",
          "Gerenciar sistema de créditos",
          "Processar pagamentos",
          "Comunicar atualizações importantes",
          "Melhorar a experiência do usuário",
        ],
        legalBasis: "Consentimento (LGPD Art. 7º, I) e execução de contrato (LGPD Art. 7º, V)",
        retentionPeriod:
          "Dados mantidos enquanto conta estiver ativa; removidos após 2 anos de inatividade",
      },
      rights: {
        access: "Você pode acessar todos os seus dados a qualquer momento",
        correction: "Você pode corrigir dados incorretos nas configurações",
        deletion: "Você pode solicitar a exclusão completa de seus dados",
        portability: "Você pode exportar todos os seus dados",
        objection: "Você pode se opor ao processamento de dados",
      },
      generatedAt: new Date().toISOString(),
    };
  }

  /**
   * Check if a user has been inactive and mark for potential deletion
   * (LGPD requires reasonable retention periods)
   */
  async checkDataRetention(): Promise<void> {
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

    // Find users who haven't updated any resume in 2+ years
    const inactiveUsers = await this.prisma.user.findMany({
      where: {
        AND: [
          {
            updatedAt: {
              lt: twoYearsAgo,
            },
          },
          {
            resumes: {
              every: {
                updatedAt: {
                  lt: twoYearsAgo,
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        email: true,
        updatedAt: true,
      },
    });

    this.logger.log(
      `LGPD: Found ${inactiveUsers.length} inactive users for potential data cleanup`,
    );

    // In a real implementation, you would:
    // 1. Send notification emails to inactive users
    // 2. Wait for a grace period (e.g., 30 days)
    // 3. Then delete data if no response
    // This should be implemented as a scheduled job
  }

  /**
   * Log LGPD-related activities for audit purposes
   */
  private logLgpdActivity(
    userId: string,
    action: "export" | "delete" | "access",
    details: Record<string, unknown>,
  ): void {
    // In a production environment, you might want to store these logs
    // in a separate audit table or external logging system
    this.logger.log(`LGPD Activity: ${action} for user ${userId}`, details);
  }
}
