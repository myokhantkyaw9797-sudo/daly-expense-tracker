import React, { useState } from "react";
import { categoryService } from "../services/categoryService";
import type { CategoryResponseDto, CategoryType } from "../types/api";
import { PlusIcon, TagIcon, TrashIcon } from "./Icons";

interface CategoryViewProps {
  userId: string;
  categories: CategoryResponseDto[];
  onCategoriesChange: (next: CategoryResponseDto[]) => void;
}

export const CategoryView: React.FC<CategoryViewProps> = ({
  userId,
  categories,
  onCategoriesChange,
}) => {
  const [name, setName] = useState("");
  const [type, setType] = useState<CategoryType>("EXPENSE");
  const [filterType, setFilterType] = useState<"ALL" | CategoryType>("ALL");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setError("Category Name ထည့်ရန်လိုအပ်ပါသည်။");
      return;
    }

    setSubmitting(true);
    try {
      const created = await categoryService.create({
        name: trimmed,
        type,
        userId,
      });
      onCategoriesChange([...categories, created]);
      setName("");
      setSuccess("Category အသစ် ထည့်သွင်းပြီးပါပြီ။");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Category ထည့်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    setError(null);
    setSuccess(null);
    if (!window.confirm(`"${catName}" Category ကို ဖျက်မှာ သေချာပါသလား?`)) return;

    setDeletingId(id);
    try {
      await categoryService.delete(id);
      onCategoriesChange(categories.filter((c) => c.id !== id));
      setSuccess("Category ကို ဖျက်လိုက်ပါပြီ။");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Category ဖျက်ရာတွင် အမှားဖြစ်ခဲ့ပါသည်။");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = categories.filter((c) => {
    if (filterType === "ALL") return true;
    return c.type?.toUpperCase() === filterType;
  });

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h1 className="page-head__title">Category စီမံခန့်ခွဲမှု</h1>
          <p className="page-head__sub">ဝင်ငွေ (INCOME) နှင့် ထွက်ငွေ (EXPENSE) အမျိုးအစားများ</p>
        </div>
        <span className="badge badge--neutral">{filtered.length} ခု</span>
      </div>

      {error && <div className="banner banner--error">{error}</div>}
      {success && <div className="banner banner--success">{success}</div>}

      <form className="card card--pad" onSubmit={handleCreate}>
        <div className="cat-form-grid">
          <div className="field">
            <label className="field__label" htmlFor="catName">Category Name</label>
            <input
              id="catName"
              type="text"
              className="field__input"
              placeholder="ဥပမာ - Food, Salary, Transport"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field__label" htmlFor="catType">Type</label>
            <select
              id="catType"
              className="field__input"
              value={type}
              onChange={(e) => setType(e.target.value as CategoryType)}
            >
              <option value="EXPENSE">EXPENSE (ထွက်ငွေ)</option>
              <option value="INCOME">INCOME (ဝင်ငွေ)</option>
            </select>
          </div>

          <button type="submit" className="btn btn--primary" disabled={submitting}>
            <PlusIcon size={17} />
            <span>{submitting ? "သိမ်းနေသည်..." : "ထည့်မည်"}</span>
          </button>
        </div>
      </form>

      <div className="segmented">
        {(["ALL", "EXPENSE", "INCOME"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`segmented__btn ${filterType === tab ? "is-active" : ""}`}
            onClick={() => setFilterType(tab)}
          >
            {tab === "ALL" ? "အားလုံး" : tab === "EXPENSE" ? "ထွက်ငွေ (EXPENSE)" : "ဝင်ငွေ (INCOME)"}
          </button>
        ))}
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-box">Category မှတ်တမ်း မရှိသေးပါ။</div>
        ) : (
          <ul className="cat-list">
            {filtered.map((cat) => {
              const isIncome = cat.type?.toUpperCase() === "INCOME";
              return (
                <li key={cat.id} className="cat-item">
                  <div className="cat-item__left">
                    <span className={`cat-icon ${isIncome ? "is-income" : "is-expense"}`}>
                      <TagIcon size={16} />
                    </span>
                    <span className="cat-item__name">{cat.name}</span>
                    <span className={`pill ${isIncome ? "pill--income" : "pill--expense"}`}>
                      {cat.type}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn btn--danger-ghost"
                    onClick={() => handleDelete(cat.id, cat.name)}
                    disabled={deletingId === cat.id}
                  >
                    <TrashIcon size={15} />
                    <span>{deletingId === cat.id ? "..." : "ဖျက်မည်"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};
