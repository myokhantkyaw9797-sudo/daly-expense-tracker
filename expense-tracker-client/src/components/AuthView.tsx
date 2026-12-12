import React, { useEffect, useState } from "react";
import { authService } from "../services/authService";
import type { AuthResponseDto } from "../types/api";
import { EyeIcon, EyeOffIcon, WalletIcon } from "./Icons";

type AuthMode = "LOGIN" | "REGISTER" | "FORGOT" | "RESET";

interface AuthViewProps {
  onAuthenticated: (auth: AuthResponseDto) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [showPassword, setShowPassword] = useState(false);

  // Login
  const [usernameOrEamil, setUsernameOrEamil] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");

  // Forgot / Reset
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const clearFeedback = () => {
    setError(null);
    setInfo(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const auth = await authService.login({
        usernameOrEamil: usernameOrEamil.trim(),
        password: loginPassword,
      });
      onAuthenticated(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login ဝင်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      await authService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password: registerPassword,
      });
      setInfo("အကောင့်ဖွင့်ခြင်း အောင်မြင်ပါပြီ။ အခု Login ဝင်နိုင်ပါပြီ။");
      setUsernameOrEamil(username.trim());
      setMode("LOGIN");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Register လုပ်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (cooldown > 0) return;

    setLoading(true);
    try {
      const res = await authService.forgotPassword({ email: resetEmail.trim() });
      setInfo(res.message || "Reset Code ကို Email သို့ ပို့ပေးလိုက်ပါပြီ။");
      setCooldown(60);
      setMode("RESET");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Code တောင်းဆိုရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    setLoading(true);
    try {
      const res = await authService.resetPassword({
        email: resetEmail.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });
      setInfo(res.message || "Password ပြောင်းလဲခြင်း အောင်မြင်ပါပြီ။");
      setNewPassword("");
      setResetCode("");
      setMode("LOGIN");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password ပြောင်းရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand__icon">
            <WalletIcon size={24} />
          </div>
          <div>
            <h1 className="auth-brand__title">ExpenseFlow</h1>
            <p className="auth-brand__sub">Personal Income & Expense Tracker</p>
          </div>
        </div>

        {(mode === "LOGIN" || mode === "REGISTER") && (
          <div className="auth-switch">
            <button
              type="button"
              className={`auth-switch__btn ${mode === "LOGIN" ? "is-active" : ""}`}
              onClick={() => {
                clearFeedback();
                setMode("LOGIN");
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`auth-switch__btn ${mode === "REGISTER" ? "is-active" : ""}`}
              onClick={() => {
                clearFeedback();
                setMode("REGISTER");
              }}
            >
              Register
            </button>
          </div>
        )}

        {error && <div className="banner banner--error">{error}</div>}
        {info && <div className="banner banner--success">{info}</div>}

        {mode === "LOGIN" && (
          <form onSubmit={handleLogin} className="stack-md">
            <div className="field">
              <label className="field__label" htmlFor="loginUser">
                Username or Email
              </label>
              <input
                id="loginUser"
                type="text"
                className="field__input"
                placeholder="username သို့မဟုတ် email ရိုက်ထည့်ပါ"
                value={usernameOrEamil}
                onChange={(e) => setUsernameOrEamil(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="loginPass">
                Password
              </label>
              <div className="input-with-action">
                <input
                  id="loginPass"
                  type={showPassword ? "text" : "password"}
                  className="field__input"
                  placeholder="Password ရိုက်ထည့်ပါ"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            <div className="auth-meta-row">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearFeedback();
                  setResetEmail(usernameOrEamil.includes("@") ? usernameOrEamil : "");
                  setMode("FORGOT");
                }}
              >
                Password မေ့သွားလား?
              </button>
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? "ဝင်ရောက်နေသည်..." : "Login ဝင်မည်"}
            </button>
          </form>
        )}

        {mode === "REGISTER" && (
          <form onSubmit={handleRegister} className="stack-md">
            <div className="grid-2">
              <div className="field">
                <label className="field__label" htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  className="field__input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  className="field__input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="regUsername">Username</label>
              <input
                id="regUsername"
                type="text"
                className="field__input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="field__label" htmlFor="regEmail">Email</label>
                <input
                  id="regEmail"
                  type="email"
                  className="field__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label className="field__label" htmlFor="regPhone">Phone Number</label>
                <input
                  id="regPhone"
                  type="text"
                  className="field__input"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="field__label" htmlFor="regPass">Password</label>
              <input
                id="regPass"
                type={showPassword ? "text" : "password"}
                className="field__input"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? "ဖန်တီးနေသည်..." : "အကောင့်ဖွင့်မည်"}
            </button>
          </form>
        )}

        {mode === "FORGOT" && (
          <form onSubmit={handleForgotPassword} className="stack-md">
            <div className="field">
              <label className="field__label" htmlFor="forgotEmail">Registered Email</label>
              <input
                id="forgotEmail"
                type="email"
                className="field__input"
                placeholder="name@example.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--full"
              disabled={loading || cooldown > 0}
            >
              {loading
                ? "ပို့နေသည်..."
                : cooldown > 0
                ? `ပြန်တောင်းရန် (${cooldown}s)`
                : "Reset Code ပို့မည်"}
            </button>

            <div className="auth-footer-links">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearFeedback();
                  setMode("RESET");
                }}
              >
                Code ရပြီးသားလား? Reset လုပ်မည်
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearFeedback();
                  setMode("LOGIN");
                }}
              >
                Login သို့ ပြန်သွားမည်
              </button>
            </div>
          </form>
        )}

        {mode === "RESET" && (
          <form onSubmit={handleResetPassword} className="stack-md">
            <div className="field">
              <label className="field__label" htmlFor="resetEmail">Email</label>
              <input
                id="resetEmail"
                type="email"
                className="field__input"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="resetCode">6-Digit Reset Code</label>
              <input
                id="resetCode"
                type="text"
                maxLength={6}
                className="field__input"
                placeholder="123456"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="newPass">New Password (6 - 10 chars)</label>
              <input
                id="newPass"
                type="password"
                minLength={6}
                maxLength={10}
                className="field__input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading ? "ပြောင်းနေသည်..." : "Password အသစ်သတ်မှတ်မည်"}
            </button>

            <div className="auth-footer-links">
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearFeedback();
                  setMode("FORGOT");
                }}
              >
                Code ပြန်တောင်းမည်
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  clearFeedback();
                  setMode("LOGIN");
                }}
              >
                Login သို့ ပြန်သွားမည်
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
