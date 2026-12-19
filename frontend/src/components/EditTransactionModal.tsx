import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { TransactionI } from "../types/transaction";
import type { CategoryI } from "../types/category";

type TransactionType = "income" | "expense";

export interface UpdateTransactionDataI {
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  description: string;
}

interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: TransactionI | null;
  categories: CategoryI[];
  onSubmit: (id: string, data: UpdateTransactionDataI) => Promise<void>;
  submitting?: boolean;
}

function EditTransactionModal({
  isOpen,
  onClose,
  transaction,
  categories,
  onSubmit,
  submitting = false,
}: EditTransactionModalProps) {
  const [title, setTitle] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Populate form whenever a transaction is selected
  useEffect(() => {
    if (transaction && isOpen) {
      setTitle(transaction.title);
      setAmount(String(transaction.amount));
      setType(transaction.type);
      setCategory(transaction.category._id);
      setDate(transaction.date.slice(0, 10));
      setDescription(transaction.description || "");
      setError(null);
    }
  }, [transaction, isOpen]);

  // Show only categories matching the selected type
  const filteredCategories = categories.filter((item) => item.type === type);

  function handleClose() {
    if (submitting) return;
    onClose();
  }

  function handleTypeChange(value: TransactionType) {
    setType(value);
    setCategory("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!transaction || submitting) return;

    try {
      setError(null);

      const updatedData: UpdateTransactionDataI = {
        title: title.trim(),
        amount: Number(amount),
        type,
        category,
        date,
        description: description.trim(),
      };

      await onSubmit(transaction._id, updatedData);

      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }

  if (!isOpen || !transaction) {
    return null;
  }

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
        aria-labelledby="edit-transaction-title"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e9ede7] bg-white shadow-2xl sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2
              id="edit-transaction-title"
              className="text-lg font-bold tracking-tight text-[#202c25] sm:text-xl"
            >
              Edit Transaction
            </h2>

            <p className="mt-1 text-xs text-[#929b92]">
              Update your transaction details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] hover:text-[#29352c] disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6"
        >
          <div className="space-y-4 sm:space-y-5">
            {/* Title */}
            <div className="min-w-0">
              <label htmlFor="edit-title" className={labelClass}>
                Transaction Title
              </label>

              <input
                id="edit-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Amount and Type */}
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="edit-amount" className={labelClass}>
                  Amount (₹)
                </label>

                <input
                  id="edit-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="edit-type" className={labelClass}>
                  Transaction Type
                </label>

                <select
                  id="edit-type"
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
                <label htmlFor="edit-category" className={labelClass}>
                  Category
                </label>

                <select
                  id="edit-category"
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
                <label htmlFor="edit-date" className={labelClass}>
                  Date
                </label>

                <input
                  id="edit-date"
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
              <label htmlFor="edit-description" className={labelClass}>
                Description
                <span className="ml-2 text-xs font-normal text-[#929b92]">
                  (Optional)
                </span>
              </label>

              <textarea
                id="edit-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add additional details..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="mt-4 break-words rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:mt-7 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="w-full rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || filteredCategories.length === 0}
              className="w-full rounded-xl bg-[#294b3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {submitting ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditTransactionModal;
