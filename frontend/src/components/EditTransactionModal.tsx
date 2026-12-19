import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";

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

  function handleTypeChange(value: TransactionType) {
    setType(value);
    setCategory("");
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!transaction) return;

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
    "w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#29352c] outline-none transition placeholder:text-[#a1aaa2] focus:border-[#294b3a] focus:ring-2 focus:ring-[#294b3a]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#39463c]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251d]/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-transaction-title"
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#e9ede7] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5">
          <div>
            <h2
              id="edit-transaction-title"
              className="text-xl font-bold tracking-tight text-[#202c25]"
            >
              Edit Transaction
            </h2>

            <p className="mt-1 text-xs text-[#929b92]">
              Update your transaction details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] hover:text-[#29352c]"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-5">
            {/* Title */}
            <div>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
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

              <div>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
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
              </div>

              <div>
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
            <div>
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
              className="rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || filteredCategories.length === 0}
              className="rounded-xl bg-[#294b3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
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
