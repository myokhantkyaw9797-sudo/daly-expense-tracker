import { useState } from "react";
import { AuthCard } from "./components/AuthCard";
import { authService } from "./services/authService";
import type { AuthResponse, UserResponse } from "./types/auth";
import "./styles/auth.css";

export function App() {
  const [user, setUser] = useState<UserResponse | null>(() =>
    authService.getStoredUser()
  );

  const handleAuthenticated = (auth: AuthResponse) => {
    setUser(auth.user);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  if (!user) {
    return <AuthCard onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-shell" style={{ maxWidth: 520, gridTemplateColumns: "1fr" }}>
        <div className="auth-form-panel">
          <span className="auth-tag" style={{ color: "#059669", background: "#ecfdf5" }}>
            Authenticated
          </span>
          <h2 className="auth-title" style={{ marginTop: 12 }}>
            ကြိုဆိုပါတယ်၊ {user.username}
          </h2>
          <p className="auth-subtitle">
            Email: {user.email} • Phone: {user.phoneNumber}
          </p>
          <button type="button" className="auth-submit" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;