import React, { useState } from "react";
import { authService } from "../services/authService";
import type { AuthResponse } from "../types/auth";

interface AuthCardProps {
  onAuthenticated: (auth: AuthResponse) => void;
}

type AuthMode = "login" | "register" | "forgot" | "reset";

export const AuthCard: React.FC<AuthCardProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [usernameOrEamil, setUsernameOrEamil] = useState("");
  const [password, setPassword] = useState("");

  // Register state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Forgot & Reset Password state
  const [resetEmail, setResetEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setShowPassword(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const authData = await authService.login({
        usernameOrEamil: usernameOrEamil.trim(),
        password,
      });
      onAuthenticated(authData);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Login ဝင်ရောက်ခြင်း မအောင်မြင်ပါ။"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      await authService.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
      });
      setSuccessMsg("အကောင့်ဖွင့်ခြင်း အောင်မြင်ပါပြီ။ အခု Login ဝင်ရောက်နိုင်ပါပြီ။");
      setMode("login");
      setUsernameOrEamil(username.trim());
      setPassword("");
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "အကောင့်ဖွင့်ခြင်း မအောင်မြင်ပါ။"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const trimmedEmail = resetEmail.trim();

    try {
      const res = await authService.forgotPassword({ email: trimmedEmail });
      setResetEmail(trimmedEmail);
      setSuccessMsg(res.message);
      setMode("reset");
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Reset Code ပို့ခြင်း မအောင်မြင်ပါ။"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await authService.resetPassword({
        email: resetEmail.trim(),
        resetCode: resetCode.trim(),
        newPassword,
      });
      setSuccessMsg(res.message);
      setUsernameOrEamil(resetEmail.trim());
      setPassword("");
      setResetCode("");
      setNewPassword("");
      setMode("login");
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Password အသစ်ပြောင်းခြင်း မအောင်မြင်ပါ။"
      );
    } finally {
      setLoading(false);
    }
  };

  const renderHeading = () => {
    switch (mode) {
      case "login":
        return {
          title: "အကောင့်ဝင်ရန်",
          subtitle:
            "သင့်အကောင့်ထဲ ဝင်ရောက်ရန် Username သို့မဟုတ် Email နဲ့ Password ထည့်ပါ။",
        };
      case "register":
        return {
          title: "အကောင့်အသစ် ဖွင့်ရန်",
          subtitle: "စတင်အသုံးပြုရန် လိုအပ်သော အချက်အလက်များကို ဖြည့်စွက်ပါ။",
        };
      case "forgot":
        return {
          title: "Password မေ့နေပါသလား?",
          subtitle:
            "Reset Code လက်ခံရန် သင့်အကောင့်တွင် မှတ်ပုံတင်ထားသော Email ကို ထည့်ပါ။",
        };
      case "reset":
        return {
          title: "Password အသစ် သတ်မှတ်ရန်",
          subtitle:
            "Email ထဲသို့ ရောက်ရှိလာသော ၆ လုံး Reset Code နှင့် Password အသစ်ကို ထည့်ပါ။",
        };
    }
  };

  const heading = renderHeading();

  return (
    <div className="auth-wrapper">
      <div className="auth-shell">
        <div className="auth-visual">
          <div>
            <span className="auth-tag">Personal Expense Tracker</span>
            <h1>ငွေကြေးစီးဆင်းမှုကို စနစ်တကျ ထိန်းချုပ်ပါ</h1>
            <p>
              နေ့စဉ် ဝင်ငွေနဲ့ ထွက်ငွေတွေကို ရှင်းလင်းပြတ်သားစွာ မှတ်တမ်းတင်ပြီး ကိုယ်ပိုင်ဘဏ္ဍာရေးကို ပိုမိုခိုင်မာအောင် တည်ဆောက်ပါ။
            </p>
          </div>

          <div className="auth-preview-card">
            <div className="auth-preview-label">Monthly Cashflow Overview</div>
            <div className="auth-preview-balance">Net Balance ••••</div>
            <div className="auth-preview-row">
              <div className="auth-pill-income">+ Income Tracking</div>
              <div className="auth-pill-expense">- Expense Control</div>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          {(mode === "login" || mode === "register") && (
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={`auth-tab ${mode === "login" ? "active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={`auth-tab ${mode === "register" ? "active" : ""}`}
                onClick={() => switchMode("register")}
              >
                Register
              </button>
            </div>
          )}

          <h2 className="auth-title">{heading.title}</h2>
          <p className="auth-subtitle">{heading.subtitle}</p>

          {errorMsg && <div className="auth-error">{errorMsg}</div>}
          {successMsg && <div className="auth-success">{successMsg}</div>}

          {mode === "login" && (
            <form onSubmit={handleLogin}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="login-username-email">
                  Username or Email
                </label>
                <input
                  id="login-username-email"
                  className="auth-input"
                  type="text"
                  placeholder="username သို့မဟုတ် email ထည့်ပါ"
                  value={usernameOrEamil}
                  onChange={(e) => setUsernameOrEamil(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="login-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="login-password"
                    className="auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password ထည့်ပါ"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pw"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "ဝှက်ရန်" : "ပြရန်"}
                  </button>
                </div>
              </div>

              <div style={{ textAlign: "right", marginBottom: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(usernameOrEamil.includes("@") ? usernameOrEamil : "");
                    switchMode("forgot");
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#059669",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Password မေ့နေပါသလား?
                </button>
              </div>

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "ဝင်ရောက်နေသည်..." : "Login ဝင်မည်"}
              </button>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={handleRegister}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <div className="auth-group">
                  <label className="auth-label" htmlFor="reg-firstname">
                    First Name
                  </label>
                  <input
                    id="reg-firstname"
                    className="auth-input"
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>

                <div className="auth-group">
                  <label className="auth-label" htmlFor="reg-lastname">
                    Last Name
                  </label>
                  <input
                    id="reg-lastname"
                    className="auth-input"
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reg-username">
                  Username
                </label>
                <input
                  id="reg-username"
                  className="auth-input"
                  type="text"
                  placeholder="Username ထည့်ပါ"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reg-email">
                  Email
                </label>
                <input
                  id="reg-email"
                  className="auth-input"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reg-phone">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  className="auth-input"
                  type="text"
                  placeholder="09xxxxxxxxx"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reg-password">
                  Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="reg-password"
                    className="auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password ထည့်ပါ"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pw"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "ဝှက်ရန်" : "ပြရန်"}
                  </button>
                </div>
              </div>

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "အကောင့်ဖွင့်နေသည်..." : "အကောင့်ဖွင့်မည်"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotPassword}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="forgot-email">
                  Email
                </label>
                <input
                  id="forgot-email"
                  className="auth-input"
                  type="email"
                  placeholder="example@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </div>

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "ပို့နေသည်..." : "Reset Code ပို့မည်"}
              </button>

              <div style={{ textAlign: "center", marginTop: 14 }}>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#5c7068",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Login စာမျက်နှာသို့ ပြန်သွားမည်
                </button>
              </div>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPassword}>
              <div className="auth-group">
                <label className="auth-label" htmlFor="reset-email">
                  Email
                </label>
                <input
                  id="reset-email"
                  className="auth-input"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reset-code">
                  Reset Code (6 digits)
                </label>
                <input
                  id="reset-code"
                  className="auth-input"
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  required
                />
              </div>

              <div className="auth-group">
                <label className="auth-label" htmlFor="reset-new-password">
                  New Password
                </label>
                <div className="auth-input-wrap">
                  <input
                    id="reset-new-password"
                    className="auth-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password အသစ် ထည့်ပါ"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-pw"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "ဝှက်ရန်" : "ပြရန်"}
                  </button>
                </div>
              </div>

              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? "ပြောင်းလဲနေသည်..." : "Password အသစ် သိမ်းမည်"}
              </button>

              <div style={{ textAlign: "center", marginTop: 14 }}>
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#5c7068",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Login စာမျက်နှာသို့ ပြန်သွားမည်
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthCard;