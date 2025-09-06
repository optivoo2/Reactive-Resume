import { t } from "@lingui/macro";
import type { Stripe } from "@stripe/stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";

import { axios } from "@/client/libs/axios";

// ✅ Stripe Types
export type StripeConfig = {
  publishableKey: string;
};

export type CreateStripePaymentRequest = {
  priceId: string;
  currency?: string;
};

export type CreateStripePaymentResponse = {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  priceId: string;
};

// ✅ Legacy support for existing components
export type CreateStripePaymentLegacyRequest = {
  credits: number;
  currency?: string;
};

export type CreateStripePaymentLegacyResponse = {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
};

export type CreditPackage = {
  id: string;
  priceId: string; // ✅ Stripe Price ID for payment processing
  name: string;
  credits: number;
  price: number;
  currency: string;
  description: string;
  popular?: boolean;
  savings?: string;
};

// ✅ Stripe Client Singleton
let stripePromise: Promise<Stripe | null> | null = null;

const getStripe = async (): Promise<Stripe | null> => {
  if (!stripePromise) {
    try {
      // Get publishable key from backend API
      const response = await axios.get<StripeConfig>("/stripe/config");
      const { publishableKey } = response.data;

      if (!publishableKey) {
        throw new Error("Stripe publishable key not configured");
      }

      stripePromise = loadStripe(publishableKey);
    } catch (error) {
      throw new Error(
        `Failed to get Stripe configuration: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
  return stripePromise;
};

// ✅ API Functions
const fetchStripeConfig = async (): Promise<StripeConfig> => {
  const response: AxiosResponse<StripeConfig> = await axios.get("/stripe/config");
  return response.data;
};

const fetchCreditPackages = async (): Promise<CreditPackage[]> => {
  const response: AxiosResponse<CreditPackage[]> = await axios.get("/stripe/packages");
  return response.data;
};

const createStripePayment = async (
  data: CreateStripePaymentRequest,
): Promise<CreateStripePaymentResponse> => {
  const response: AxiosResponse<CreateStripePaymentResponse> = await axios.post(
    "/stripe/create-payment",
    data,
  );
  return response.data;
};

const createStripePaymentLegacy = async (
  data: CreateStripePaymentLegacyRequest,
): Promise<CreateStripePaymentLegacyResponse> => {
  const response: AxiosResponse<CreateStripePaymentLegacyResponse> = await axios.post(
    "/stripe/create-payment-legacy",
    data,
  );
  return response.data;
};

// ✅ React Query Hooks
export const useStripeConfig = () => {
  return useQuery({
    queryKey: ["stripe-config"],
    queryFn: fetchStripeConfig,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useStripeCreditPackages = () => {
  return useQuery({
    queryKey: ["stripe-credit-packages"],
    queryFn: fetchCreditPackages,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useCreateStripePayment = () => {
  return useMutation({
    mutationFn: createStripePayment,
  });
};

export const useCreateStripePaymentLegacy = () => {
  return useMutation({
    mutationFn: createStripePaymentLegacy,
  });
};

// ✅ Stripe Payment Processing Helper
export const processStripePayment = async (
  clientSecret: string,
  paymentMethodId?: string,
): Promise<{ success: boolean; error?: string }> => {
  try {
    const stripe = await getStripe();
    if (!stripe) {
      return { success: false, error: t`Stripe não está disponível` };
    }

    let result;

    if (paymentMethodId) {
      // Confirm with existing payment method
      result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethodId,
      });
    } else {
      // This would typically be called with Stripe Elements
      // For now, we'll handle this in the component
      throw new Error(t`Payment method required`);
    }

    if (result.error) {
      return { success: false, error: result.error.message };
    }

    if (result.paymentIntent.status === "succeeded") {
      return { success: true };
    }

    return { success: false, error: t`Pagamento não foi confirmado` };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : t`Erro desconhecido`;
    return { success: false, error: errorMessage };
  }
};

// ✅ Export Stripe client getter for components
export { getStripe };
