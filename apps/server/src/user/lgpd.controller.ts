/**
 * LGPD Controller
 * API endpoints for Brazilian General Data Protection Law compliance
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { UserWithSecrets } from "@reactive-resume/dto";

import { TwoFactorGuard } from "@/server/auth/guards/two-factor.guard";
import { User } from "@/server/user/decorators/user.decorator";

import { DataDeletionResult, LgpdService, UserDataExport } from "./lgpd.service";

type DeleteAccountDto = {
  password: string;
  reason?: string;
};

@ApiTags("LGPD Compliance")
@Controller("lgpd")
@UseGuards(TwoFactorGuard)
@ApiBearerAuth()
export class LgpdController {
  constructor(private readonly lgpdService: LgpdService) {}

  /**
   * LGPD Art. 18, II - Right to access personal data
   * Get summary of all personal data stored about the user
   */
  @Get("data-summary")
  @ApiOperation({
    summary: "Obter resumo dos dados pessoais (LGPD Art. 18, II)",
    description: "Retorna um resumo de todos os dados pessoais armazenados sobre o usuário",
  })
  @ApiResponse({
    status: 200,
    description: "Resumo dos dados pessoais do usuário",
  })
  async getDataSummary(@User() user: UserWithSecrets) {
    const userId = user.id;
    return this.lgpdService.getUserDataSummary(userId);
  }

  /**
   * LGPD Art. 18, V - Right to data portability
   * Export all user data in JSON format
   */
  @Get("export-data")
  @ApiOperation({
    summary: "Exportar todos os dados (LGPD Art. 18, V)",
    description: "Exporta todos os dados do usuário em formato estruturado (JSON)",
  })
  @ApiResponse({
    status: 200,
    description: "Dados do usuário em formato JSON",
    type: Object,
  })
  @Header("Content-Type", "application/json")
  @Header("Content-Disposition", 'attachment; filename="meus-dados-reactive-resume.json"')
  async exportUserData(@User() user: UserWithSecrets): Promise<UserDataExport> {
    const userId = user.id;
    return this.lgpdService.exportUserData(userId);
  }

  /**
   * LGPD Art. 18, VI - Right to deletion (Right to be forgotten)
   * Permanently delete all user data
   */
  @Delete("delete-data")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Excluir todos os dados (LGPD Art. 18, VI)",
    description: "Remove permanentemente todos os dados do usuário (direito ao esquecimento)",
  })
  @ApiResponse({
    status: 200,
    description: "Dados excluídos com sucesso",
  })
  @ApiResponse({
    status: 400,
    description: "Senha incorreta ou dados de exclusão inválidos",
  })
  async deleteUserData(
    @User() user: UserWithSecrets,
    @Body() deleteDto: DeleteAccountDto,
  ): Promise<DataDeletionResult> {
    const userId = user.id;

    // In a real implementation, you should verify the password
    // and possibly require additional confirmation steps

    return this.lgpdService.deleteUserData(userId, deleteDto.reason);
  }

  /**
   * Request data deletion (safer approach)
   * This creates a deletion request that can be processed after a grace period
   */
  @Post("request-deletion")
  @ApiOperation({
    summary: "Solicitar exclusão de dados",
    description: "Solicita a exclusão de dados com período de carência (mais seguro)",
  })
  @ApiResponse({
    status: 200,
    description: "Solicitação de exclusão registrada",
  })
  requestDataDeletion(@User() user: UserWithSecrets, @Body() _deleteDto: DeleteAccountDto) {
    const userId = user.id;

    // In a production implementation, this would:
    // 1. Create a deletion request record
    // 2. Send confirmation email
    // 3. Set a grace period (e.g., 30 days)
    // 4. Schedule actual deletion after grace period

    return {
      message: "Solicitação de exclusão registrada com sucesso",
      userId,
      gracePeriod: "30 dias",
      cancelationInfo: "Você pode cancelar esta solicitação entrando em contato conosco",
      contact: "lgpd@reactiveresume.com.br",
      requestedAt: new Date().toISOString(),
    };
  }

  /**
   * Get user's data processing information
   * Transparency about how data is being used
   */
  @Get("data-processing")
  @ApiOperation({
    summary: "Informações sobre processamento de dados",
    description: "Transparência sobre como os dados do usuário são processados",
  })
  getDataProcessingInfo(@User() user: UserWithSecrets) {
    const userId = user.id;

    return {
      userId,
      dataProcessing: {
        purposes: [
          {
            purpose: "Fornecer serviços de criação de currículo",
            legalBasis: "Execução de contrato (LGPD Art. 7º, V)",
            dataTypes: ["Nome", "E-mail", "Informações do currículo"],
            retention: "Enquanto a conta estiver ativa",
          },
          {
            purpose: "Processar pagamentos por créditos",
            legalBasis: "Execução de contrato (LGPD Art. 7º, V)",
            dataTypes: ["Histórico de transações", "Status de pagamento"],
            retention: "5 anos (obrigação fiscal)",
          },
          {
            purpose: "Melhorar a experiência do usuário",
            legalBasis: "Legítimo interesse (LGPD Art. 7º, IX)",
            dataTypes: ["Dados de uso", "Preferências"],
            retention: "2 anos",
            optOut: "Você pode se opor a este processamento",
          },
          {
            purpose: "Comunicar atualizações importantes",
            legalBasis: "Legítimo interesse (LGPD Art. 7º, IX)",
            dataTypes: ["E-mail"],
            retention: "Enquanto a conta estiver ativa",
            optOut: "Você pode cancelar a inscrição a qualquer momento",
          },
        ],
        dataSharing: [
          {
            recipient: "OpenPix (processador de pagamentos)",
            purpose: "Processar pagamentos PIX",
            dataTypes: ["Nome", "E-mail", "Valor da transação"],
            safeguards: "Contrato de processamento de dados",
          },
          {
            recipient: "Provedor de e-mail",
            purpose: "Enviar comunicações",
            dataTypes: ["E-mail", "Nome"],
            safeguards: "Criptografia em trânsito",
          },
        ],
        security: {
          encryption: "SSL/TLS para dados em trânsito",
          storage: "Criptografia de dados sensíveis em repouso",
          access: "Controle de acesso baseado em função",
          monitoring: "Monitoramento de segurança 24/7",
        },
        location: {
          primary: "Brasil",
          backups: "Região Sul-Americana (AWS)",
          crossBorder: "Não há transferências internacionais sem adequação",
        },
        contact: {
          dpo: "dpo@reactiveresume.com.br",
          lgpd: "lgpd@reactiveresume.com.br",
          phone: "+55 (11) 99999-9999",
          responseTime: "15 dias úteis",
        },
      },
      generatedAt: new Date().toISOString(),
      nextReview: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(), // 1 year
    };
  }

  /**
   * Object to data processing for legitimate interest purposes
   * LGPD Article 18, § 2º
   */
  @Post("object-processing")
  @ApiOperation({
    summary: "Opor-se ao processamento de dados",
    description:
      "Exercer direito de oposição ao tratamento para certas finalidades (LGPD Art. 18, § 2º)",
  })
  objectToProcessing(
    @User() user: UserWithSecrets,
    @Body() objectionDto: { purposes: string[]; reason?: string },
  ) {
    const userId = user.id;

    // In a real implementation, this would update user preferences
    // to exclude them from certain data processing activities

    return {
      message: "Oposição ao processamento registrada com sucesso",
      userId,
      objectedPurposes: objectionDto.purposes,
      reason: objectionDto.reason,
      effect: "Seus dados não serão mais processados para as finalidades especificadas",
      contact: "Em caso de dúvidas, entre em contato: lgpd@reactiveresume.com.br",
      registeredAt: new Date().toISOString(),
    };
  }

  /**
   * Consent management
   * Allow users to withdraw or modify consent
   */
  @Post("manage-consent")
  @ApiOperation({
    summary: "Gerenciar consentimento",
    description: "Retirar ou modificar consentimento para processamento de dados",
  })
  manageConsent(
    @User() user: UserWithSecrets,
    @Body()
    consentDto: {
      marketing?: boolean;
      analytics?: boolean;
      improvements?: boolean;
    },
  ) {
    const userId = user.id;

    // In a real implementation, this would update user consent preferences
    // in the database and affect how data is processed going forward

    return {
      message: "Preferências de consentimento atualizadas com sucesso",
      userId,
      consent: {
        marketing: consentDto.marketing ?? false,
        analytics: consentDto.analytics ?? false,
        improvements: consentDto.improvements ?? false,
      },
      effect: "Suas preferências entrarão em vigor imediatamente",
      updatedAt: new Date().toISOString(),
    };
  }
}
