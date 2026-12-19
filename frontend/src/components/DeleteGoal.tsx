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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold text-[#29352c]">Delete Goal?</h2>

        <p className="mt-3 text-sm leading-6 text-[#89938b]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#29352c]">{goalTitle}</span>?
          This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-xl border border-[#e5eae3] px-4 py-2.5 text-sm font-semibold text-[#56645a] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={onConfirm}
            className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
          >
            {submitting ? "Deleting..." : "Delete Goal"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteGoal;
