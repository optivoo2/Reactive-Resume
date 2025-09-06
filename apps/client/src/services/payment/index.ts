import { useMutation, useQuery } from "@tanstack/react-query";

import { axios } from "@/client/libs/axios";

type CreditPackage = {
  id: string;
  credits: number;
  price: number;
  label: string;
  badge?: string;
  savings?: string;
};

type PaymentIntent = {
  paymentId: string;
  checkoutUrl: string;
  pixQrCode?: string;
};

type PaymentHistory = {
  id: string;
  amount: number;
  credits: number;
  status: string;
  createdAt: string;
};

export const useCreditPackages = () => {
  return useQuery<CreditPackage[]>({
    queryKey: ["credit-packages"],
    queryFn: async () => {
      const response = await axios.get("/payment/packages");
      return response.data;
    },
  });
};

export const useCreatePayment = () => {
  return useMutation({
    mutationFn: async (params: { packageId: string; paymentMethod: "pix" | "card" | "boleto" }) => {
      const response = await axios.post("/payment/create", params);
      return response.data as PaymentIntent;
    },
  });
};

export const usePaymentHistory = () => {
  return useQuery<PaymentHistory[]>({
    queryKey: ["payment-history"],
    queryFn: async () => {
      const response = await axios.get("/payment/history");
      return response.data;
    },
  });
};
