import React, { useMemo, useState } from "react";
import { transactionService } from "../services/transactionService";
import type { CategoryResponseDto, TransactionResponseDto } from "../types/api";
import { CalendarIcon, PlusIcon, TrashIcon, TrendDownIcon, TrendUpIcon } from "./Icons";

interface TransactionViewProps {
  userId: string;
  categories: CategoryResponseDto[];
  transactions: TransactionResponseDto[];
  onTransactionsChange: (next: TransactionResponseDto[]) => void;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatMoney(val: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(val);
}

export const TransactionView: React.FC<TransactionViewProps> = ({
  userId,
  categories,
  transactions,
  onTransactionsChange,
}) => {
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [transactionDate, setTransactionDate] = useState(todayIso());
  const [description, setDescription] = useState("");

  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchText, setSearchText] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const selectedCategoryId = categoryId || categories[0]?.id || "";

  const categoryTypeMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => {
      map.set(c.name.trim().toLowerCase(), c.type?.toUpperCase() || "EXPENSE");
    });
    return map;
  }, [categories]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setError("ငွေပမာဏ 0 ထက်ကြီးရပါမည်။");
      return;
    }
    if (!selectedCategoryId) {
      setError("Category ရွေးချယ်ရန်လိုအပ်ပါသည်။ (Category tab တွင် အရင်ဖန်တီးပါ)");
      return;
    }

    setSubmitting(true);
    try {
      const created = await transactionService.create({
        amount: numAmount,
        description: description.trim(),
        transactionDate,
        userId,
        categoryId: selectedCategoryId,
      });
      onTransactionsChange([created, ...transactions]);
      setAmount("");
      setDescription("");
      setSuccess("Transaction မှတ်တမ်း ထည့်သွင်းပြီးပါပြီ။");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction ထည့်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setSuccess(null);
    if (!window.confirm("ဤ Transaction မှတ်တမ်းကို ဖျက်မှာ သေချာပါသလား?")) return;

    setDeletingId(id);
    try {
      await transactionService.delete(id);
      onTransactionsChange(transactions.filter((t) => t.id !== id));
      setSuccess("Transaction ကို ဖျက်လိုက်ပါပြီ။");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transaction ဖျက်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = transactions.filter((t) => {
    const matchCat =
      filterCategory === "ALL" ||
      (t.categoryName || "").toLowerCase() === filterCategory.toLowerCase();
    const q = searchText.trim().toLowerCase();
    const matchSearch =
      !q ||
      (t.description || "").toLowerCase().includes(q) ||
      (t.categoryName || "").toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1 className="page-head__title">ဝင်ငွေ / ထွက်ငွေ မှတ်တမ်းများ</h1>
          <p className="page-head__sub">နေ့စဉ် အသုံးစရိတ် နှင့် ဝင်ငွေများကို စီမံခန့်ခွဲခြင်း</p>
        </div>
        <span className="badge badge--neutral">{filtered.length} မှတ်တမ်း</span>
      </div>

      {error && <div className="banner banner--error">{error}</div>}
      {success && <div className="banner banner--success">{success}</div>}

      <form className="card card--pad" onSubmit={handleCreate}>
        <div className="tx-form-grid">
          <div className="field">
            <label className="field__label" htmlFor="txAmount">ငွေပမာဏ (Amount)</label>
            <input
              id="txAmount"
              type="number"
              step="0.01"
              min="0.01"
              className="field__input"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="txCategory">Category</label>
            <select
              id="txCategory"
              className="field__input"
              value={selectedCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              disabled={categories.length === 0}
            >
              {categories.length === 0 ? (
                <option value="">Category မရှိသေးပါ</option>
              ) : (
                categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="txDate">ရက်စွဲ (Date)</label>
            <input
              id="txDate"
              type="date"
              className="field__input"
              value={transactionDate}
              onChange={(e) => setTransactionDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="txDesc">မှတ်ချက် (Description)</label>
            <input
              id="txDesc"
              type="text"
              className="field__input"
              placeholder="ဥပမာ - နေ့လယ်စာ၊ လစာ"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            <PlusIcon size={17} />
            <span>{submitting ? "သိမ်းနေသည်..." : "ထည့်မည်"}</span>
          </button>
        </div>
      </form>

      <div className="toolbar-row">
        <select
          className="field__input filter-select"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="ALL">Category အားလုံး</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          className="field__input search-input"
          placeholder="မှတ်ချက် သို့မဟုတ် Category ဖြင့် ရှာရန်..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-box">သက်ဆိုင်ရာ Transaction မှတ်တမ်း မတွေ့ပါ။</div>
        ) : (
          <ul className="tx-list">
            {filtered.map((tx) => {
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
                        <span className={`pill ${isIncome ? "pill--income" : "pill--expense"}`}>
                          {tx.categoryName}
                        </span>
                        <span className="meta-date">
                          <CalendarIcon size={13} />
                          {tx.transactionDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="tx-item__right">
                    <span className={`tx-amount ${isIncome ? "text-income" : "text-expense"}`}>
                      {isIncome ? "+" : "-"}
                      {formatMoney(Number(tx.amount) || 0)}
                    </span>
                    <button
                      type="button"
                      className="btn btn--danger-ghost"
                      onClick={() => handleDelete(tx.id)}
                      disabled={deletingId === tx.id}
                      title="ဖျက်မည်"
                    >
                      <TrashIcon size={15} />
                      <span>{deletingId === tx.id ? "..." : "ဖျက်မည်"}</span>
                    </button>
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
