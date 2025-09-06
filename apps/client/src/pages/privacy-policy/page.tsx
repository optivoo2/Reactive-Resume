/**
 * Privacy Policy Page - LGPD Compliance
 * Portuguese privacy policy for Brazilian market
 *
 * Note: This page contains legally required LGPD compliance text
 * that must remain in Portuguese as per Brazilian law.
 * Translation linting is disabled for legal compliance reasons.
 */

/* eslint-disable lingui/no-unlocalized-strings */
/* eslint-disable jsx-a11y/accessible-emoji */

import { Helmet } from "react-helmet-async";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const PrivacyPolicyPage = () => {
  return (
    <>
      <Helmet>
        <title>Política de Privacidade - LGPD | Reactive Resume</title>
        <meta
          name="description"
          content="Política de privacidade em conformidade com a LGPD (Lei Geral de Proteção de Dados) - Reactive Resume Brasil"
        />
      </Helmet>

      <div className="container max-w-4xl space-y-8 py-12">
        {/* Header */}
        <div className="space-y-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900">Política de Privacidade</h1>
          <p className="text-lg text-gray-600">Em conformidade com a LGPD (Lei nº 13.709/2018)</p>
          <div className="text-sm text-gray-500">
            Última atualização: {new Date().toLocaleDateString("pt-BR")}
          </div>
        </div>

        <Card className="p-8">
          <div className="prose prose-gray max-w-none">
            {/* 1. Informações Gerais */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">1. Informações Gerais</h2>
              <p className="mb-4 leading-relaxed text-gray-700">
                Esta Política de Privacidade descreve como a <strong>Reactive Resume</strong>
                coleta, usa, armazena e protege suas informações pessoais, em total conformidade com
                a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
              </p>
              <div className="rounded-lg border-l-4 border-blue-400 bg-blue-50 p-4">
                <p className="text-sm">
                  <strong>Controlador de Dados:</strong> Reactive Resume Brasil
                  <br />
                  <strong>Contato:</strong> lgpd@reactiveresume.com.br
                  <br />
                  <strong>Encarregado de Dados (DPO):</strong> dpo@reactiveresume.com.br
                </p>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 2. Dados Coletados */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">2. Dados que Coletamos</h2>

              <h3 className="mb-3 text-xl font-medium text-gray-800">
                2.1 Dados Fornecidos por Você
              </h3>
              <ul className="mb-4 ml-6 list-disc space-y-1 text-gray-700">
                <li>Nome completo</li>
                <li>Endereço de e-mail</li>
                <li>Informações do currículo (experiência profissional, formação, etc.)</li>
                <li>Foto de perfil (opcional)</li>
                <li>Preferências de idioma e configurações</li>
              </ul>

              <h3 className="mb-3 text-xl font-medium text-gray-800">
                2.2 Dados Coletados Automaticamente
              </h3>
              <ul className="mb-4 ml-6 list-disc space-y-1 text-gray-700">
                <li>Endereço IP e localização aproximada</li>
                <li>Informações do navegador e dispositivo</li>
                <li>Dados de navegação (páginas visitadas, tempo de permanência)</li>
                <li>Logs de acesso e segurança</li>
                <li>Cookies e tecnologias similares</li>
              </ul>

              <h3 className="mb-3 text-xl font-medium text-gray-800">2.3 Dados de Pagamento</h3>
              <ul className="mb-4 ml-6 list-disc space-y-1 text-gray-700">
                <li>Histórico de compras de créditos</li>
                <li>Status de transações PIX</li>
                <li>Dados necessários para emissão de recibos</li>
              </ul>
              <div className="rounded border-l-4 border-green-400 bg-green-50 p-3 text-sm">
                <strong>🔒 Importante:</strong> Não armazenamos dados de cartão de crédito ou
                informações bancárias. Os pagamentos são processados pelos nossos parceiros seguros
                (OpenPix/PagSeguro).
              </div>
            </section>

            <Separator className="my-8" />

            {/* 3. Finalidades */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                3. Como Utilizamos seus Dados
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-4">
                  <h4 className="mb-2 font-medium text-gray-900">✅ Finalidades Principais</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• Criar e manter sua conta</li>
                    <li>• Gerar currículos personalizados</li>
                    <li>• Processar pagamentos por créditos</li>
                    <li>• Fornecer suporte ao cliente</li>
                  </ul>
                </div>
                <div className="rounded-lg bg-gray-50 p-4">
                  <h4 className="mb-2 font-medium text-gray-900">📊 Finalidades Secundárias</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• Melhorar nossos serviços</li>
                    <li>• Enviar comunicações importantes</li>
                    <li>• Garantir a segurança da plataforma</li>
                    <li>• Cumprir obrigações legais</li>
                  </ul>
                </div>
              </div>

              <div className="mt-4 rounded border-l-4 border-yellow-400 bg-yellow-50 p-4">
                <p className="text-sm text-yellow-800">
                  <strong>Base Legal (LGPD):</strong> Consentimento (Art. 7º, I), execução de
                  contrato (Art. 7º, V), e legítimo interesse (Art. 7º, IX) para melhorias do
                  serviço.
                </p>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 4. Seus Direitos LGPD */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                4. Seus Direitos pela LGPD
              </h2>

              <div className="grid gap-4">
                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="mb-2 font-medium text-blue-600">
                    📋 Direito de Acesso (Art. 18, II)
                  </h4>
                  <p className="text-sm text-gray-700">
                    Você pode solicitar informações sobre quais dados pessoais temos sobre você.
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="mb-2 font-medium text-green-600">
                    ✏️ Direito de Correção (Art. 18, III)
                  </h4>
                  <p className="text-sm text-gray-700">
                    Você pode atualizar informações incorretas ou incompletas a qualquer momento.
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="mb-2 font-medium text-red-600">
                    🗑️ Direito de Exclusão (Art. 18, VI)
                  </h4>
                  <p className="text-sm text-gray-700">
                    Você pode solicitar a remoção completa de seus dados (direito ao esquecimento).
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="mb-2 font-medium text-purple-600">
                    📤 Direito de Portabilidade (Art. 18, V)
                  </h4>
                  <p className="text-sm text-gray-700">
                    Você pode exportar seus dados em formato legível e estruturado.
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h4 className="mb-2 font-medium text-orange-600">
                    🚫 Direito de Oposição (Art. 18, § 2º)
                  </h4>
                  <p className="text-sm text-gray-700">
                    Você pode se opor ao tratamento de dados para determinadas finalidades.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-lg bg-blue-50 p-4">
                <h4 className="mb-2 font-medium text-blue-800">Como exercer seus direitos:</h4>
                <p className="mb-2 text-sm text-blue-700">
                  Entre em contato conosco através dos canais oficiais:
                </p>
                <ul className="space-y-1 text-sm text-blue-700">
                  <li>
                    📧 E-mail: <strong>lgpd@reactiveresume.com.br</strong>
                  </li>
                  <li>
                    📱 WhatsApp: <strong>+55 (11) 99999-9999</strong>
                  </li>
                  <li>
                    ⏰ Prazo de resposta: <strong>Até 15 dias úteis</strong>
                  </li>
                </ul>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 5. Compartilhamento */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                5. Compartilhamento de Dados
              </h2>

              <div className="mb-4 rounded-lg border-l-4 border-red-400 bg-red-50 p-4">
                <p className="font-medium text-red-800">
                  🚨 NÃO VENDEMOS ou comercializamos seus dados pessoais com terceiros.
                </p>
              </div>

              <p className="mb-4 text-gray-700">Compartilhamos dados apenas quando necessário:</p>

              <ul className="ml-6 list-disc space-y-2 text-gray-700">
                <li>
                  <strong>Processadores de pagamento</strong> (OpenPix, PagSeguro) - apenas para
                  transações
                </li>
                <li>
                  <strong>Provedores de e-mail</strong> - para comunicações importantes
                </li>
                <li>
                  <strong>Provedores de nuvem</strong> - para hospedagem segura dos dados
                </li>
                <li>
                  <strong>Autoridades legais</strong> - quando exigido por lei ou ordem judicial
                </li>
              </ul>
            </section>

            <Separator className="my-8" />

            {/* 6. Segurança */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">6. Segurança dos Dados</h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <h4 className="mb-2 font-medium text-gray-900">🔐 Medidas Técnicas</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• Criptografia SSL/TLS (HTTPS)</li>
                    <li>• Hash de senhas com bcrypt</li>
                    <li>• Firewall e monitoramento</li>
                    <li>• Backups automáticos seguros</li>
                  </ul>
                </div>
                <div>
                  <h4 className="mb-2 font-medium text-gray-900">👥 Medidas Organizacionais</h4>
                  <ul className="space-y-1 text-sm text-gray-700">
                    <li>• Acesso restrito aos dados</li>
                    <li>• Treinamento da equipe</li>
                    <li>• Políticas de segurança</li>
                    <li>• Auditoria regular</li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 7. Retenção */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">7. Retenção de Dados</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between rounded bg-gray-50 p-3">
                  <span className="font-medium">Dados de conta ativa:</span>
                  <span className="text-green-600">Enquanto a conta existir</span>
                </div>
                <div className="flex items-center justify-between rounded bg-gray-50 p-3">
                  <span className="font-medium">Dados de conta inativa:</span>
                  <span className="text-orange-600">Removidos após 2 anos</span>
                </div>
                <div className="flex items-center justify-between rounded bg-gray-50 p-3">
                  <span className="font-medium">Logs de segurança:</span>
                  <span className="text-blue-600">Mantidos por 1 ano</span>
                </div>
                <div className="flex items-center justify-between rounded bg-gray-50 p-3">
                  <span className="font-medium">Dados de pagamento:</span>
                  <span className="text-purple-600">5 anos (obrigação fiscal)</span>
                </div>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 8. Cookies */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                8. Cookies e Tecnologias Similares
              </h2>

              <p className="mb-4 text-gray-700">
                Utilizamos cookies para melhorar sua experiência:
              </p>

              <div className="grid gap-3">
                <div className="rounded border border-green-200 bg-green-50 p-3">
                  <h4 className="font-medium text-green-800">🔧 Cookies Necessários</h4>
                  <p className="text-sm text-green-700">
                    Essenciais para login e funcionalidades básicas
                  </p>
                </div>
                <div className="rounded border border-blue-200 bg-blue-50 p-3">
                  <h4 className="font-medium text-blue-800">📊 Cookies Analíticos</h4>
                  <p className="text-sm text-blue-700">
                    Ajudam a entender como você usa nosso site
                  </p>
                </div>
                <div className="rounded border border-purple-200 bg-purple-50 p-3">
                  <h4 className="font-medium text-purple-800">🎯 Cookies de Marketing</h4>
                  <p className="text-sm text-purple-700">Personalizam anúncios e conteúdo</p>
                </div>
              </div>

              <div className="mt-4 rounded border border-yellow-200 bg-yellow-50 p-3">
                <p className="text-sm text-yellow-800">
                  Você pode gerenciar suas preferências de cookies através do banner de
                  consentimento ou nas configurações do seu navegador.
                </p>
              </div>
            </section>

            <Separator className="my-8" />

            {/* 9. Alterações */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                9. Alterações nesta Política
              </h2>

              <p className="mb-4 text-gray-700">
                Podemos atualizar esta política periodicamente. Quando isso acontecer:
              </p>

              <ul className="ml-6 list-disc space-y-1 text-gray-700">
                <li>Notificaremos por e-mail sobre mudanças importantes</li>
                <li>Atualizaremos a data da "última atualização"</li>
                <li>Destacaremos as principais alterações na plataforma</li>
                <li>Solicitaremos novo consentimento quando necessário</li>
              </ul>
            </section>

            <Separator className="my-8" />

            {/* 10. Contato */}
            <section className="mb-8">
              <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                10. Entre em Contato - Encarregado de Dados
              </h2>

              <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
                <h4 className="mb-4 font-medium text-blue-800">
                  📞 Canais Oficiais para Questões de Privacidade:
                </h4>

                <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                  <div>
                    <div className="font-medium text-blue-800">Encarregado de Dados (DPO):</div>
                    <div className="text-blue-700">dpo@reactiveresume.com.br</div>
                  </div>
                  <div>
                    <div className="font-medium text-blue-800">E-mail LGPD:</div>
                    <div className="text-blue-700">lgpd@reactiveresume.com.br</div>
                  </div>
                  <div>
                    <div className="font-medium text-blue-800">WhatsApp:</div>
                    <div className="text-blue-700">+55 (11) 99999-9999</div>
                  </div>
                  <div>
                    <div className="font-medium text-blue-800">Prazo de Resposta:</div>
                    <div className="text-blue-700">Até 15 dias úteis</div>
                  </div>
                </div>

                <div className="mt-4 border-t border-blue-200 pt-4">
                  <p className="text-xs text-blue-600">
                    Horário de atendimento: Segunda a Sexta, 9h às 18h (horário de Brasília)
                  </p>
                </div>
              </div>
            </section>

            <Separator className="my-8" />

            {/* Footer Legal */}
            <section className="rounded-lg bg-gray-50 py-6 text-center">
              <p className="mb-2 text-sm text-gray-600">
                <strong>Esta política está em total conformidade com:</strong>
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-500">
                <span>🇧🇷 LGPD (Lei 13.709/2018)</span>
                <span>•</span>
                <span>📋 Marco Civil da Internet</span>
                <span>•</span>
                <span>🔐 Código de Defesa do Consumidor</span>
              </div>
            </section>
          </div>
        </Card>

        {/* Action buttons */}
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link to="/">
            <Button variant="outline">Voltar ao Início</Button>
          </Link>
          <Link to="/dashboard/settings">
            <Button>Gerenciar Privacidade</Button>
          </Link>
        </div>
      </div>
    </>
  );
};

export { PrivacyPolicyPage as Component };
