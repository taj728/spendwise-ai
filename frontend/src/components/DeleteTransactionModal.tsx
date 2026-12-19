import { useState } from "react";
import type { TransactionI } from "../types/transaction";

interface DeleteTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: TransactionI | null;
  onSubmit: (id: string) => Promise<void>;
  deleting: boolean;
}

function DeleteTransactionModal({
  isOpen,
  onClose,
  transaction,
  onSubmit,
  deleting,
}: DeleteTransactionModalProps) {
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!transaction) return;

    try {
      setError(null);
      await onSubmit(transaction._id);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251d]/50 p-4 backdrop-blur-sm"
      onClick={() => !deleting && onClose()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-md rounded-2xl border border-[#e9ede7] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon */}
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="m19 6-1 14H6L5 6" />
            <path d="M10 11v5M14 11v5" />
          </svg>
        </div>

        {/* Confirmation Message */}
        <h2 id="delete-title" className="mt-5 text-lg font-bold text-[#202c25]">
          Delete Transaction?
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#89938b]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#39463c]">
            {transaction.title}
          </span>
          ? This action cannot be undone.
        </p>

        {/* Transaction Details */}
        <div className="mt-4 rounded-xl border border-[#edf0eb] bg-[#fafbf9] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[#929b92]">Transaction amount</span>

            <span className="text-sm font-bold text-[#29352c]">
              ₹{transaction.amount.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-[#929b92]">Transaction type</span>

            <span className="text-xs font-semibold capitalize text-[#56645a]">
              {transaction.type}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteTransactionModal;
