interface DeleteGoalProps {
  isOpen: boolean;
  goalTitle: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  submitting: boolean;
}

function DeleteGoal({
  isOpen,
  goalTitle,
  onClose,
  onConfirm,
  submitting,
}: DeleteGoalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#17251d]/50 p-3 backdrop-blur-sm sm:p-4"
      onClick={() => !submitting && onClose()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-goal-title"
        className="max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto rounded-2xl border border-[#e9ede7] bg-white p-4 shadow-2xl sm:max-h-[90dvh] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon */}
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-2xl text-red-500 sm:h-12 sm:w-12">
          ×
        </div>

        {/* Confirmation Message */}
        <h2
          id="delete-goal-title"
          className="mt-4 text-lg font-bold text-[#29352c] sm:mt-5"
        >
          Delete Goal?
        </h2>

        <p className="mt-2 break-words text-sm leading-6 text-[#89938b]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#29352c]">{goalTitle}</span>?
          This action cannot be undone.
        </p>

        {/* Actions */}
        <div className="mt-5 flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:mt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="w-full rounded-xl border border-[#e5eae3] px-4 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {submitting ? "Deleting..." : "Delete Goal"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteGoal;
