export interface UserResponseDto {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phoneNumber: string;
  createdAt?: string;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserResponseDto;
}

export interface LoginRequestDto {
  usernameOrEamil: string;
  password: string;
}

export interface RegisterRequestDto {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export interface ForgotPasswordRequestDto {
  email: string;
}

export interface ResetPasswordRequestDto {
  email: string;
  resetCode: string;
  newPassword: string;
}

export interface MessageResponseDto {
  message: string;
}

export type CategoryType = "INCOME" | "EXPENSE";

export interface CategoryRequestDto {
  name: string;
  type: CategoryType | string;
  userId: string;
}

export interface CategoryResponseDto {
  id: string;
  name: string;
  type: string;
}

export interface TransactionRequestDto {
  amount: number;
  description: string;
  transactionDate: string; // YYYY-MM-DD
  userId: string;
  categoryId: string;
}

export interface TransactionResponseDto {
  id: string;
  amount: number;
  description: string;
  transactionDate: string;
  categoryName: string;
}
