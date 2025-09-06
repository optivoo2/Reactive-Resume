type CreditPackage = {
  id: string;
  credits: number;
  price: number;
  priceInCents: number;
  description: string;
  popular: boolean;
  savings?: string;
};

type PixCharge = {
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

type CreateChargeRequest = {
  credits: number;
  customerData?: {
    name?: string;
    email?: string;
    taxID?: string;
    phone?: string;
  };
};

type PaymentStatus = {
  correlationID: string;
  status: string;
  paid: boolean;
};

class OpenPixService {
  private readonly baseURL = "/api/openpix";

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = localStorage.getItem("access_token");

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers as Record<string, string>),
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message ?? "Erro na requisição");
    }

    return response.json();
  }

  /**
   * Get available credit packages
   */
  async getPackages(): Promise<{ packages: CreditPackage[] }> {
    return this.request<{ packages: CreditPackage[] }>("/packages");
  }

  /**
   * Create a PIX charge for credit purchase
   */
  async createCharge(data: CreateChargeRequest): Promise<{
    success: boolean;
    charge: PixCharge;
    message: string;
  }> {
    return this.request("/create-charge", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /**
   * Purchase a specific credit package
   */
  async purchasePackage(
    packageId: string,
    customerData?: { name?: string; taxID?: string; phone?: string },
  ): Promise<{
    success: boolean;
    charge: PixCharge;
    message: string;
  }> {
    return this.request(`/package/${packageId}`, {
      method: "POST",
      body: JSON.stringify(customerData ?? {}),
    });
  }

  /**
   * Check payment status
   */
  async getPaymentStatus(correlationID: string): Promise<PaymentStatus> {
    return this.request<PaymentStatus>(`/status/${correlationID}`);
  }

  /**
   * Create static QR code for custom amounts
   */
  async createStaticQR(credits?: number): Promise<{
    success: boolean;
    qrCode: string;
    payload: string;
    credits?: number;
    message: string;
  }> {
    return this.request("/static-qr", {
      method: "POST",
      body: JSON.stringify({ credits }),
    });
  }

  /**
   * Format Brazilian currency
   */
  formatCurrency(cents: number): string {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(cents / 100);
  }

  /**
   * Format Brazilian CPF/CNPJ
   */
  formatTaxID(taxID: string): string {
    const digits = taxID.replace(/\D/g, "");

    if (digits.length === 11) {
      // CPF: 123.456.789-12
      return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    } else if (digits.length === 14) {
      // CNPJ: 12.345.678/0001-90
      return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
    }

    return taxID;
  }

  /**
   * Validate CPF
   */
  validateCPF(cpf: string): boolean {
    const digits = cpf.replace(/\D/g, "");

    if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) {
      return false;
    }

    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += Number.parseInt(digits[i]) * (10 - i);
    }
    const digit1 = (sum * 10) % 11;
    const expectedDigit1 = digit1 === 10 ? 0 : digit1;

    if (Number.parseInt(digits[9]) !== expectedDigit1) {
      return false;
    }

    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += Number.parseInt(digits[i]) * (11 - i);
    }
    const digit2 = (sum * 10) % 11;
    const expectedDigit2 = digit2 === 10 ? 0 : digit2;

    return Number.parseInt(digits[10]) === expectedDigit2;
  }

  /**
   * Format phone number for Brazil
   */
  formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");

    if (digits.length === 11) {
      // (11) 99999-9999
      return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
    } else if (digits.length === 10) {
      // (11) 9999-9999
      return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
    }

    return phone;
  }
}

export const openPixService = new OpenPixService();
export type { CreateChargeRequest, CreditPackage, PaymentStatus, PixCharge };
