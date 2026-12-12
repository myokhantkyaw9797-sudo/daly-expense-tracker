import React from "react";
import type { CategoryResponseDto, TransactionResponseDto } from "../types/api";
import { CalendarIcon, TrendDownIcon, TrendUpIcon, WalletIcon } from "./Icons";

interface DashboardViewProps {
  categories: CategoryResponseDto[];
  transactions: TransactionResponseDto[];
  onGoToTransactions: () => void;
}

function formatMoney(val: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(val);
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  categories,
  transactions,
  onGoToTransactions,
}) => {
  const categoryTypeMap = new Map<string, string>();
  categories.forEach((c) => {
    categoryTypeMap.set(c.name.trim().toLowerCase(), c.type?.toUpperCase() || "EXPENSE");
  });

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    const catType = categoryTypeMap.get((tx.categoryName || "").trim().toLowerCase());
    if (catType === "INCOME") {
      totalIncome += amt;
    } else {
      totalExpense += amt;
    }
  });

  const balance = totalIncome - totalExpense;
  const recentTx = [...transactions]
    .sort((a, b) => (a.transactionDate < b.transactionDate ? 1 : -1))
    .slice(0, 6);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1 className="page-head__title">ခြုံငုံသုံးသပ်ချက် (Overview)</h1>
          <p className="page-head__sub">လက်ရှိ ဝင်ငွေ၊ ထွက်ငွေ နှင့် လက်ကျန်အခြေအနေ</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={onGoToTransactions}>
          + မှတ်တမ်းအသစ်ထည့်မည်
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card kpi-card--balance">
          <div className="kpi-card__top">
            <span className="kpi-card__label">လက်ကျန်ငွေ (Balance)</span>
            <span className="kpi-icon kpi-icon--slate">
              <WalletIcon size={18} />
            </span>
          </div>
          <div className="kpi-card__value">{formatMoney(balance)}</div>
          <div className="kpi-card__hint">စုစုပေါင်း ဝင်ငွေ − ထွက်ငွေ</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">စုစုပေါင်း ဝင်ငွေ</span>
            <span className="kpi-icon kpi-icon--income">
              <TrendUpIcon size={18} />
            </span>
          </div>
          <div className="kpi-card__value text-income">+{formatMoney(totalIncome)}</div>
          <div className="kpi-card__hint">INCOME categories</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-card__label">စုစုပေါင်း ထွက်ငွေ</span>
            <span className="kpi-icon kpi-icon--expense">
              <TrendDownIcon size={18} />
            </span>
          </div>
          <div className="kpi-card__value text-expense">-{formatMoney(totalExpense)}</div>
          <div className="kpi-card__hint">EXPENSE categories</div>
        </div>
      </div>

      <div className="card">
        <div className="card__header">
          <h2 className="card__title">လတ်တလော မှတ်တမ်းများ</h2>
          <span className="badge badge--neutral">{recentTx.length} ခု</span>
        </div>

        {recentTx.length === 0 ? (
          <div className="empty-box">Transaction မှတ်တမ်း မရှိသေးပါ။</div>
        ) : (
          <ul className="tx-list">
            {recentTx.map((tx) => {
              const isIncome =
                categoryTypeMap.get((tx.categoryName || "").trim().toLowerCase()) === "INCOME";
              return (
                <li key={tx.id} className="tx-item">
                  <div className="tx-item__left">
                    <span className={`tx-avatar ${isIncome ? "is-income" : "is-expense"}`}>
                      {isIncome ? <TrendUpIcon size={16} /> : <TrendDownIcon size={16} />}
                    </span>
                    <div>
                      <div className="tx-item__title">
                        {tx.description || tx.categoryName}
                      </div>
                      <div className="tx-item__meta">
                        <span className="chip">{tx.categoryName}</span>
                        <span className="meta-date">
                          <CalendarIcon size={13} />
                          {tx.transactionDate}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={`tx-amount ${isIncome ? "text-income" : "text-expense"}`}>
                    {isIncome ? "+" : "-"}
                    {formatMoney(Number(tx.amount) || 0)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
