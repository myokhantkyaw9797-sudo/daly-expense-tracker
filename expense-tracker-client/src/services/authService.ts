import { apiRequest, tokenStorage } from "./apiClient";
import type {
  AuthResponseDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  MessageResponseDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
  UserResponseDto,
} from "../types/api";

export const authService = {
  getStoredUser(): UserResponseDto | null {
    return tokenStorage.getUser();
  },

  async login(payload: LoginRequestDto): Promise<AuthResponseDto> {
    const data = await apiRequest<AuthResponseDto>(
      "/users/login",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      { auth: false, retryOn401: false }
    );
    tokenStorage.setAuth(data);
    return data;
  },

  async register(payload: RegisterRequestDto): Promise<UserResponseDto> {
    return apiRequest<UserResponseDto>(
      "/users/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      { auth: false, retryOn401: false }
    );
  },

  async forgotPassword(payload: ForgotPasswordRequestDto): Promise<MessageResponseDto> {
    return apiRequest<MessageResponseDto>(
      "/users/forgot-password",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      { auth: false, retryOn401: false }
    );
  },

  async resetPassword(payload: ResetPasswordRequestDto): Promise<MessageResponseDto> {
    return apiRequest<MessageResponseDto>(
      "/users/reset-password",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
      { auth: false, retryOn401: false }
    );
  },

  logout(): void {
    tokenStorage.clear();
  },
};