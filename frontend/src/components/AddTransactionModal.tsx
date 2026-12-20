import { useState } from "react";
import type { FormEvent } from "react";
import type { CategoryI } from "../types/category";

type TransactionType = "income" | "expense";

export interface CreateTransactionDataI {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  description?: string;
}

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryI[];
  onSubmit: (transaction: CreateTransactionDataI) => void | Promise<void>;
  submitting?: boolean;
}

function getTodayDate(): string {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function AddTransactionModal({
  isOpen,
  onClose,
  categories,
  onSubmit,
  submitting = false,
}: AddTransactionModalProps) {
  const [title, setTitle] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<string>("");
  const [date, setDate] = useState<string>(getTodayDate());
  const [description, setDescription] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Show only categories matching the selected transaction type
  const filteredCategories = categories.filter((item) => item.type === type);

  function resetForm() {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("");
    setDate(getTodayDate());
    setDescription("");
    setError(null);
  }

  function handleClose() {
    if (submitting) return;

    resetForm();
    onClose();
  }

  function handleTypeChange(value: TransactionType) {
    setType(value);
    setCategory("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setError(null);

      const transactionData: CreateTransactionDataI = {
        title: title.trim(),
        amount: Number(amount),
        type,
        category,
        date,
        description: description.trim() || undefined,
      };

      await onSubmit(transactionData);

      resetForm();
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
    "w-full min-w-0 rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-3 py-3 text-sm text-[#29352c] outline-none transition placeholder:text-[#a1aaa2] focus:border-[#294b3a] focus:ring-2 focus:ring-[#294b3a]/10 sm:px-4";

  const labelClass = "mb-2 block text-sm font-semibold text-[#39463c]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17251d]/50 p-3 backdrop-blur-sm sm:p-4"
      onClick={handleClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-modal-title"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e9ede7] bg-white shadow-2xl sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex cursor-pointer shrink-0 items-center justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:px-6 sm:py-5 ">
          <div className="min-w-0">
            <h2
              id="transaction-modal-title"
              className="text-lg font-bold tracking-tight text-[#202c25] sm:text-xl"
            >
              Add Transaction
            </h2>

            <p className="mt-1 text-xs text-[#929b92]">
              Record your income or expenses.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex cursor-pointer h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] hover:text-[#29352c] disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Transaction Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
        >
          <div className="space-y-4 sm:space-y-5">
            {/* Title */}
            <div className="min-w-0">
              <label htmlFor="transaction-title" className={labelClass}>
                Transaction Title
              </label>

              <input
                id="transaction-title"
                type="text"
                placeholder="e.g. Grocery Shopping"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Amount and Type */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="transaction-amount" className={labelClass}>
                  Amount (₹)
                </label>

                <input
                  id="transaction-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="transaction-type" className={labelClass}>
                  Transaction Type
                </label>

                <select
                  id="transaction-type"
                  value={type}
                  onChange={(e) =>
                    handleTypeChange(e.target.value as TransactionType)
                  }
                  className={inputClass}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            {/* Category and Date */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="transaction-category" className={labelClass}>
                  Category
                </label>

                <select
                  id="transaction-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select Category</option>

                  {filteredCategories.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.name}
                    </option>
                  ))}
                </select>

                {filteredCategories.length === 0 && (
                  <p className="mt-2 text-xs leading-5 text-[#cf7654]">
                    No {type} categories available. Create a category first.
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="transaction-date" className={labelClass}>
                  Date
                </label>

                <input
                  id="transaction-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div className="min-w-0">
              <label htmlFor="transaction-description" className={labelClass}>
                Description
                <span className="ml-2 text-xs font-normal text-[#929b92]">
                  (Optional)
                </span>
              </label>

              <textarea
                id="transaction-description"
                rows={3}
                placeholder="Add additional details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <p className="mt-4 break-words rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Form Actions */}
          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:mt-7 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="w-full cursor-pointer rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || filteredCategories.length === 0}
              className="w-full cursor-pointer rounded-xl bg-[#294b3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {submitting ? "Adding..." : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTransactionModal;
