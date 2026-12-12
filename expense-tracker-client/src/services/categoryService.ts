import { apiRequest } from "./apiClient";
import type { CategoryRequestDto, CategoryResponseDto } from "../types/api";

export const categoryService = {
  create(payload: CategoryRequestDto): Promise<CategoryResponseDto> {
    return apiRequest<CategoryResponseDto>("/category/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getByUserId(userId: string): Promise<CategoryResponseDto[]> {
    return apiRequest<CategoryResponseDto[]>(`/category/get/${userId}`, {
      method: "GET",
    });
  },

  delete(id: string): Promise<string> {
    return apiRequest<string>(`/category/delete/${id}`, {
      method: "DELETE",
    });
  },
};
