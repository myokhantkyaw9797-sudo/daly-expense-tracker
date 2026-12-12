import { apiRequest } from "./apiClient";
import type { TransactionRequestDto, TransactionResponseDto } from "../types/api";

export const transactionService = {
  create(payload: TransactionRequestDto): Promise<TransactionResponseDto> {
    return apiRequest<TransactionResponseDto>("/transactions/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getByUserId(userId: string): Promise<TransactionResponseDto[]> {
    return apiRequest<TransactionResponseDto[]>(`/transactions/user/${userId}`, {
      method: "GET",
    });
  },

  delete(id: string): Promise<string> {
    return apiRequest<string>(`/transactions/delete/${id}`, {
      method: "DELETE",
    });
  },
};
