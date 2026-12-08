import type { AuthResponse, ForgotPasswordRequest, LoginRequest, MessageResponse, RegisterRequest, ResetPasswordRequest, UserResponse } from "../types/auth";


const BASE_URL = "http://localhost:8080/api/users";

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "authUser";

async function parseError(response: Response, fallBackMessage: string): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return fallBackMessage;
    try{
     const json = JSON.parse(text);
     return json.message || text;
    }catch {
      return text;
    }
  }catch{
    return fallBackMessage;
  }
}

export const authService = {
  async login(payload: LoginRequest): Promise<AuthResponse> {
    const response = await fetch (`${BASE_URL}/login`,{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload),
    });

    if(!response.ok){
      throw new Error(await parseError(response,"Login ဝင်ရောက်ခြင်း မအောင်မြင်ပါ။"));
    }

    const data: AuthResponse = await response.json();
    localStorage.setItem(ACCESS_TOKEN_KEY,data.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY,data.refreshToken);
    localStorage.setItem(USER_KEY,JSON.stringify(data.user));
    return data;
  },

  async register(payload: RegisterRequest): Promise<UserResponse>{
    const response = await fetch(`${BASE_URL}/register`,{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload),
    });

    if(!response.ok){
      throw new Error(await parseError(response,"အကောင့်ဖွင့်ခြင်း မအောင်မြင်ပါ။"));
    }

    return response.json();
  },

  logout(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getStoredUser(): UserResponse | null {
    const raw = localStorage.getItem(USER_KEY);
    if(!raw) return null;
    try{
      return JSON.parse(raw) as UserResponse;
    }catch{
      return null;
    }
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<MessageResponse> {
    const response = await fetch(`${BASE_URL}/forgot-password`,{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload),
    });

    if(!response.ok){
      throw new Error(await parseError(response,"Reset Code ပို့ခြင်း မအောင်မြင်ပါ။"));
    }

    return response.json();
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<MessageResponse> {
    const response = await fetch(`${BASE_URL}/reset-password`,{
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload),
    });

    if(!response.ok){
      throw new Error(await parseError(response,"Password ပြန်လည်သတ်မှတ်ခြင်း မအောင်မြင်ပါ။"));
    }

    return response.json();
  }
};

