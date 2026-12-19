import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { GoalI } from "../types/goal";

export interface UpdateGoalDataI {
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

interface EditGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  goal: GoalI | null;
  onSubmit: (id: string, data: UpdateGoalDataI) => Promise<void>;
  submitting: boolean;
}

function EditGoalModal({
  isOpen,
  onClose,
  goal,
  onSubmit,
  submitting,
}: EditGoalModalProps) {
  const [title, setTitle] = useState<string>("");
  const [targetAmount, setTargetAmount] = useState<string>("");
  const [currentAmount, setCurrentAmount] = useState<string>("");
  const [deadline, setDeadline] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  // Populate the form when a goal is selected
  useEffect(() => {
    if (goal && isOpen) {
      setTitle(goal.title);
      setTargetAmount(String(goal.targetAmount));
      setCurrentAmount(String(goal.currentAmount));
      setDeadline(goal.deadline.slice(0, 10));
      setError(null);
    }
  }, [goal, isOpen]);

  // Close modal
  function handleClose() {
    if (submitting) return;
    onClose();
  }

  // Submit form
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!goal || submitting) return;

    try {
      setError(null);

      const updatedData: UpdateGoalDataI = {
        title: title.trim(),
        targetAmount: Number(targetAmount),
        currentAmount: Number(currentAmount),
        deadline,
      };

      await onSubmit(goal._id, updatedData);

      onClose();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Something went wrong");
      }
    }
  }

  if (!isOpen || !goal) return null;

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
        aria-labelledby="edit-goal-title"
        className="flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#e9ede7] bg-white shadow-2xl sm:max-h-[90dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2
              id="edit-goal-title"
              className="text-lg font-bold text-[#202c25] sm:text-xl"
            >
              Edit Savings Goal
            </h2>

            <p className="mt-1 text-xs text-[#929b92]">
              Update your savings goal details.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] disabled:cursor-not-allowed disabled:opacity-50"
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
              <label htmlFor="edit-goal-title-input" className={labelClass}>
                Goal Name
              </label>

              <input
                id="edit-goal-title-input"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Target Amount */}
            <div className="min-w-0">
              <label htmlFor="edit-goal-target" className={labelClass}>
                Target Amount (₹)
              </label>

              <input
                id="edit-goal-target"
                type="number"
                min="0.01"
                step="0.01"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Current Savings */}
            <div className="min-w-0">
              <label htmlFor="edit-goal-current" className={labelClass}>
                Current Savings (₹)
              </label>

              <input
                id="edit-goal-current"
                type="number"
                min="0"
                step="0.01"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            {/* Deadline */}
            <div className="min-w-0">
              <label htmlFor="edit-goal-deadline" className={labelClass}>
                Target Deadline
              </label>

              <input
                id="edit-goal-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={inputClass}
                required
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
              disabled={
                submitting ||
                !title.trim() ||
                Number(targetAmount) <= 0 ||
                Number(currentAmount) < 0 ||
                !deadline
              }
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

export default EditGoalModal;
