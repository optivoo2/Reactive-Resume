import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { axios } from "@/client/libs/axios";

type CreditBalance = {
  credits: number;
  costs: Record<string, number>;
};

type CreditTransaction = {
  id: string;
  amount: number;
  balance: number;
  type: string;
  description: string;
  createdAt: string;
};

export const useCredits = () => {
  return useQuery<CreditBalance>({
    queryKey: ["credits"],
    queryFn: async () => {
      const response = await axios.get("/credits");
      return response.data;
    },
  });
};

export const useCreditTransactions = () => {
  return useQuery<CreditTransaction[]>({
    queryKey: ["credit-transactions"],
    queryFn: async () => {
      const response = await axios.get("/credits/transactions");
      return response.data;
    },
  });
};

export const useDeductCredits = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      amount: number;
      type: string;
      description: string;
      metadata?: Record<string, unknown>;
    }) => {
      const response = await axios.post("/credits/deduct", params);
      return response.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["credits"] });
      void queryClient.invalidateQueries({ queryKey: ["credit-transactions"] });
    },
  });
};
