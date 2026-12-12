import { useCallback, useEffect, useState } from "react";
import { AuthView } from "./components/AuthView";
import { CategoryView } from "./components/CategoryView";
import { DashboardView } from "./components/DashboardView";
import { TransactionView } from "./components/TransactionView";
import {
  ArrowLeftRightIcon,
  DashboardIcon,
  LogoutIcon,
  TagIcon,
  WalletIcon,
} from "./components/Icons";

import { categoryService } from "./services/categoryService";
import { transactionService } from "./services/transactionService";
import type {
  AuthResponseDto,
  CategoryResponseDto,
  TransactionResponseDto,
  UserResponseDto,
} from "./types/api";
import "./styles/app.css";
import { authService } from "./services/authService";

type ActiveTab = "DASHBOARD" | "TRANSACTIONS" | "CATEGORIES";

export function App() {
  const [user, setUser] = useState<UserResponseDto | null>(() =>
    authService.getStoredUser()
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("DASHBOARD");

  const [categories, setCategories] = useState<CategoryResponseDto[]>([]);
  const [transactions, setTransactions] = useState<TransactionResponseDto[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadWorkspaceData = useCallback(async (userId: string) => {
    setLoadingData(true);
    setSyncError(null);
    try {
      const [cats, txs] = await Promise.all([
        categoryService.getByUserId(userId),
        transactionService.getByUserId(userId),
      ]);
      setCategories(Array.isArray(cats) ? cats : []);
      setTransactions(Array.isArray(txs) ? txs : []);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "ဒေတာများ ရယူရာတွင် အမှားဖြစ်ခဲ့ပါသည်။"
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id) {
      loadWorkspaceData(user.id);
    } else {
      setCategories([]);
      setTransactions([]);
    }
  }, [user?.id, loadWorkspaceData]);

  const handleAuthenticated = (auth: AuthResponseDto) => {
    setUser(auth.user);
    setActiveTab("DASHBOARD");
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  if (!user) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="brand-mark">
            <WalletIcon size={20} />
          </div>
          <div>
            <div className="brand-name">ExpenseFlow</div>
            <div className="brand-tag">Personal Finance</div>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-item ${activeTab === "DASHBOARD" ? "is-active" : ""}`}
            onClick={() => setActiveTab("DASHBOARD")}
          >
            <DashboardIcon />
            <span>Overview</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "TRANSACTIONS" ? "is-active" : ""}`}
            onClick={() => setActiveTab("TRANSACTIONS")}
          >
            <ArrowLeftRightIcon />
            <span>Transactions</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === "CATEGORIES" ? "is-active" : ""}`}
            onClick={() => setActiveTab("CATEGORIES")}
          >
            <TagIcon />
            <span>Categories</span>
          </button>
        </nav>

        <div className="sidebar__footer">
          <div className="user-card">
            <div className="user-card__avatar">
              {(user.username || "U").charAt(0).toUpperCase()}
            </div>
            <div className="user-card__info">
              <div className="user-card__name">{user.username}</div>
              <div className="user-card__email">{user.email}</div>
            </div>
          </div>

          <button type="button" className="btn btn--ghost btn--full" onClick={handleLogout}>
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        {syncError && <div className="banner banner--error">{syncError}</div>}

        {loadingData ? (
          <div className="card loading-box">ဒေတာများကို ရယူနေပါသည်...</div>
        ) : activeTab === "DASHBOARD" ? (
          <DashboardView
            categories={categories}
            transactions={transactions}
            onGoToTransactions={() => setActiveTab("TRANSACTIONS")}
          />
        ) : activeTab === "TRANSACTIONS" ? (
          <TransactionView
            userId={user.id}
            categories={categories}
            transactions={transactions}
            onTransactionsChange={setTransactions}
          />
        ) : (
          <CategoryView
            userId={user.id}
            categories={categories}
            onCategoriesChange={setCategories}
          />
        )}
      </main>
    </div>
  );
}

export default App;
