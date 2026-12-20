import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { BudgetI } from "../types/budget";
import type { CategoryI } from "../types/category";

export interface BudgetFormDataI {
  category: string;
  amount: number;
  month: number;
  year: number;
}

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  budget: BudgetI | null;
  categories: CategoryI[];
  onSubmit: (data: BudgetFormDataI) => Promise<void>;
  submitting: boolean;
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function BudgetModal({
  isOpen,
  onClose,
  budget,
  categories,
  onSubmit,
  submitting,
}: BudgetModalProps) {
  const [category, setCategory] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [month, setMonth] = useState<string>(String(new Date().getMonth() + 1));
  const [year, setYear] = useState<string>(String(new Date().getFullYear()));
  const [error, setError] = useState<string | null>(null);

  // Populate the form when editing a budget
  useEffect(() => {
    if (budget && isOpen) {
      setCategory(budget.category._id);
      setAmount(String(budget.amount));
      setMonth(String(budget.month));
      setYear(String(budget.year));
      setError(null);
    } else if (isOpen) {
      setCategory("");
      setAmount("");
      setMonth(String(new Date().getMonth() + 1));
      setYear(String(new Date().getFullYear()));
      setError(null);
    }
  }, [budget, isOpen]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setError(null);

      await onSubmit({
        category,
        amount: Number(amount),
        month: Number(month),
        year: Number(year),
      });

      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#29352c] outline-none transition focus:border-[#294b3a] focus:ring-2 focus:ring-[#294b3a]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#39463c]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251d]/50 p-4 backdrop-blur-sm"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e9ede7] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5">
          <div>
            <h2
              id="budget-modal-title"
              className="text-xl font-bold text-[#202c25]"
            >
              {budget ? "Edit Budget" : "Create Budget"}
            </h2>

            <p className="mt-1 text-xs text-[#929b92]">
              Set a spending limit for an expense category.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Category */}
            <div>
              <label htmlFor="budget-category" className={labelClass}>
                Expense Category
              </label>

              <select
                id="budget-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
                required
              >
                <option value="">Select Category</option>

                {categories
                  .filter((item) => item.type === "expense")
                  .map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
              </select>

              {categories.filter((item) => item.type === "expense").length ===
                0 && (
                <p className="mt-2 text-xs text-[#cf7654]">
                  Create an expense category first.
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="budget-amount" className={labelClass}>
                Budget Amount (₹)
              </label>

              <input
                id="budget-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter budget amount"
                className={inputClass}
                required
              />
            </div>

            {/* Month and Year */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="budget-month" className={labelClass}>
                  Month
                </label>

                <select
                  id="budget-month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className={inputClass}
                >
                  {months.map((item, index) => (
                    <option key={item} value={index + 1}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="budget-year" className={labelClass}>
                  Year
                </label>

                <input
                  id="budget-year"
                  type="number"
                  min="2000"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl cursor-pointer border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                submitting ||
                !category ||
                !amount ||
                Number(amount) <= 0 ||
                !Number.isInteger(Number(year)) ||
                Number(year) < 2000 ||
                !Number.isInteger(Number(month)) ||
                Number(month) < 1 ||
                Number(month) > 12
              }
              className="rounded-xl cursor-pointer bg-[#294b3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ?
                "Saving..."
              : budget ?
                "Save Changes"
              : "Create Budget"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BudgetModal;
