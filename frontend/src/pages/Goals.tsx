import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import AddGoalModal, { type CreateGoalDataI } from "../components/AddGoalModal";
import EditGoalModal, {
  type UpdateGoalDataI,
} from "../components/EditGoalModal";
import DeleteGoal from "../components/DeleteGoal";

import apiRequest from "../services/api";

import type { GoalI } from "../types/goal";

function Goals() {
  const [goals, setGoals] = useState<GoalI[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Add and Edit modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<GoalI | null>(null);

  // Delete modal state
  const [deletingGoal, setDeletingGoal] = useState<GoalI | null>(null);

  const [submitting, setSubmitting] = useState<boolean>(false);

  // Refresh goals after creating, updating or deleting
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Fetch goals
  useEffect(() => {
    async function fetchGoals() {
      try {
        setLoading(true);
        setError(null);

        const data = (await apiRequest("/goals")) as {
          message: string;
          goals: GoalI[];
        };

        setGoals(data.goals);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchGoals();
  }, [refreshKey]);

  // Open Add Goal modal
  function openAddModal() {
    setEditingGoal(null);
    setIsModalOpen(true);
  }

  // Open Edit Goal modal
  function openEditModal(goal: GoalI) {
    setEditingGoal(goal);
    setIsModalOpen(true);
  }

  // Close Add/Edit modal
  function closeModal() {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingGoal(null);
  }

  // Create a new goal
  async function handleAddGoal(goalData: CreateGoalDataI): Promise<void> {
    try {
      setSubmitting(true);

      await apiRequest("/goals", "POST", goalData);

      setIsModalOpen(false);
      setRefreshKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  }

  // Update an existing goal
  async function handleUpdateGoal(
    id: string,
    updatedData: UpdateGoalDataI,
  ): Promise<void> {
    try {
      setSubmitting(true);

      await apiRequest(`/goals/${id}`, "PUT", updatedData);

      setIsModalOpen(false);
      setEditingGoal(null);
      setRefreshKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  }

  // Delete a goal
  async function handleDeleteGoal(): Promise<void> {
    if (!deletingGoal || submitting) return;

    try {
      setSubmitting(true);
      setError(null);

      await apiRequest(`/goals/${deletingGoal._id}`, "DELETE");

      setDeletingGoal(null);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to delete goal");
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Filter goals by status
  const filteredGoals = goals.filter((goal) => {
    return statusFilter === "all" || goal.status === statusFilter;
  });

  // Calculate summary values
  const totalTarget = goals.reduce(
    (total, goal) => total + goal.targetAmount,
    0,
  );

  const totalSaved = goals.reduce(
    (total, goal) => total + goal.currentAmount,
    0,
  );

  const completedGoals = goals.filter(
    (goal) => goal.status === "completed",
  ).length;

  const activeGoals = goals.filter((goal) => goal.status === "active").length;

  // Format currency
  function formatCurrency(amount: number) {
    return `₹${amount.toLocaleString("en-IN")}`;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f8f5] lg:flex-row">
      <Sidebar />

      <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
        <Header />

        {/* Page Heading */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.15em] text-[#89938b]">
              FINANCIAL PLANNING
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
              Savings Goals
            </h1>

            <p className="mt-2 text-sm text-[#89938b]">
              Set targets, track your savings, and achieve your goals.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="flex cursor-pointer w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203c2e] sm:w-fit"
          >
            <span className="text-lg leading-none">+</span>
            Create Goal
          </button>
        </section>

        {/* Loading and Error States */}
        {loading ?
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#e9ede7] bg-white">
            <p className="text-sm text-[#929b92]">Loading savings goals...</p>
          </div>
        : error ?
          <div className="rounded-2xl border border-red-100 bg-white p-6 text-center sm:p-8">
            <p className="break-words text-sm font-medium text-red-500">
              {error}
            </p>
          </div>
        : <>
            {/* Summary Cards */}
            <section className="mb-6 grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:mb-8 sm:gap-4 xl:grid-cols-4">
              {/* Total Goals */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Total Goals
                </p>

                <h2 className="mt-4 text-2xl font-bold text-[#29352c]">
                  {goals.length}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Your savings targets
                </p>
              </div>

              {/* Total Target */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Total Target
                </p>

                <h2 className="mt-4 break-words text-xl font-bold text-[#29352c] sm:text-2xl">
                  {formatCurrency(totalTarget)}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Combined savings targets
                </p>
              </div>

              {/* Total Saved */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Total Saved
                </p>

                <h2 className="mt-4 break-words text-xl font-bold text-[#398052] sm:text-2xl">
                  {formatCurrency(totalSaved)}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Amount saved so far
                </p>
              </div>

              {/* Completed Goals */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Completed Goals
                </p>

                <h2 className="mt-4 text-2xl font-bold text-[#398052]">
                  {completedGoals}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  {activeGoals} active goals remaining
                </p>
              </div>
            </section>

            {/* Goals Section */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
              {/* Section Header */}
              <div className="flex flex-col justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <h2 className="font-semibold text-[#29352c]">
                    Your Savings Goals
                  </h2>

                  <p className="mt-1 text-xs text-[#929b92]">
                    Monitor your progress towards each target.
                  </p>
                </div>

                <span className="w-fit shrink-0 rounded-full bg-[#eaf0e9] px-3 py-1 text-xs font-semibold text-[#294b3a]">
                  {filteredGoals.length} Goals
                </span>
              </div>

              {/* Status Filter */}
              <div className="border-b border-[#edf0eb] p-4 sm:p-5">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#56645a] outline-none transition focus:border-[#294b3a] sm:max-w-xs"
                >
                  <option value="all">All Goals</option>
                  <option value="active">Active Goals</option>
                  <option value="completed">Completed Goals</option>
                </select>
              </div>

              {/* Goals List */}
              <div className="grid min-w-0 grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-2">
                {filteredGoals.length === 0 ?
                  <div className="col-span-full flex min-h-64 flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf0e9] text-3xl text-[#294b3a]">
                      ◎
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#39463c]">
                      No savings goals found
                    </p>

                    <p className="mt-2 max-w-xs text-xs leading-5 text-[#929b92]">
                      Create a savings goal and start tracking your progress.
                    </p>
                  </div>
                : filteredGoals.map((goal) => {
                    const percentage =
                      goal.targetAmount > 0 ?
                        (goal.currentAmount / goal.targetAmount) * 100
                      : 0;

                    const progressWidth = Math.min(percentage, 100);

                    const remaining = Math.max(
                      goal.targetAmount - goal.currentAmount,
                      0,
                    );

                    const isCompleted = goal.status === "completed";

                    return (
                      <div
                        key={goal._id}
                        className="min-w-0 rounded-2xl border border-[#e9ede7] p-4 transition duration-200 hover:border-[#d7e1d5] hover:shadow-sm sm:p-5"
                      >
                        {/* Goal Heading */}
                        <div className="flex min-w-0 items-start justify-between gap-2 sm:gap-3">
                          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf0e9] text-lg font-semibold text-[#294b3a] sm:h-11 sm:w-11">
                              {goal.title.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <h3 className="break-words text-sm font-semibold text-[#29352c] sm:text-base">
                                {goal.title}
                              </h3>

                              <p className="mt-1 text-xs text-[#929b92]">
                                Deadline:{" "}
                                {new Date(goal.deadline).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Edit and Delete Buttons */}
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(goal)}
                              className="rounded-lg cursor-pointer px-2 py-2 text-xs font-semibold text-[#294b3a] transition hover:bg-[#eaf0e9] sm:px-3"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingGoal(goal)}
                              className="rounded-lg cursor-pointer px-2 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 sm:px-3"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {/* Amount Details */}
                        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6">
                          <div className="min-w-0">
                            <p className="text-xs text-[#929b92]">
                              Amount Saved
                            </p>

                            <p className="mt-1 break-words text-lg font-bold text-[#29352c] sm:text-xl">
                              {formatCurrency(goal.currentAmount)}
                            </p>
                          </div>

                          <div className="min-w-0 text-right">
                            <p className="text-xs text-[#929b92]">
                              Target Amount
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold text-[#56645a] sm:text-base">
                              {formatCurrency(goal.targetAmount)}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#778078]">
                              {percentage.toFixed(1)}% completed
                            </span>

                            <span
                              className={`shrink-0 text-xs font-semibold ${
                                isCompleted ? "text-[#398052]" : (
                                  "text-[#cf7654]"
                                )
                              }`}
                            >
                              {isCompleted ? "Completed" : "In Progress"}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#edf0eb]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isCompleted ? "bg-[#398052]" : "bg-[#e58a63]"
                              }`}
                              style={{ width: `${progressWidth}%` }}
                            />
                          </div>
                        </div>

                        {/* Remaining Amount */}
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                          <span className="text-xs text-[#929b92]">
                            {isCompleted ?
                              "Target achieved"
                            : "Amount remaining"}
                          </span>

                          <span className="text-right text-sm font-bold text-[#398052]">
                            {isCompleted ?
                              "Goal completed"
                            : formatCurrency(remaining)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                }
              </div>

              {/* Footer */}
              <div className="border-t border-[#edf0eb] px-4 py-4 sm:px-6">
                <p className="text-xs text-[#929b92]">
                  Showing {filteredGoals.length} goals
                </p>
              </div>
            </section>
          </>
        }

        {/* Add Goal Modal */}
        <AddGoalModal
          isOpen={isModalOpen && editingGoal === null}
          onClose={closeModal}
          onSubmit={handleAddGoal}
          submitting={submitting}
        />

        {/* Edit Goal Modal */}
        <EditGoalModal
          isOpen={editingGoal !== null}
          onClose={closeModal}
          goal={editingGoal}
          onSubmit={handleUpdateGoal}
          submitting={submitting}
        />

        {/* Delete Goal Modal */}
        <DeleteGoal
          isOpen={deletingGoal !== null}
          goalTitle={deletingGoal?.title ?? ""}
          onClose={() => setDeletingGoal(null)}
          onConfirm={handleDeleteGoal}
          submitting={submitting}
        />
      </main>
    </div>
  );
}

export default Goals;
