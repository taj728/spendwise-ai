import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import BudgetModal, {
  type BudgetFormDataI,
} from "../components/BudgetModal.tsx";

import apiRequest from "../services/api";

import type { BudgetI } from "../types/budget";
import type { CategoryI } from "../types/category";
import type { TransactionI } from "../types/transaction";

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

function Budgets() {
  const [budgets, setBudgets] = useState<BudgetI[]>([]);
  const [categories, setCategories] = useState<CategoryI[]>([]);
  const [transactions, setTransactions] = useState<TransactionI[]>([]);

  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Add and Edit modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingBudget, setEditingBudget] = useState<BudgetI | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Refresh budget data after creating or updating
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Fetch budgets, categories and transactions
  useEffect(() => {
    async function fetchBudgetData() {
      try {
        setLoading(true);
        setError(null);

        const [budgetData, categoryData, transactionData] = await Promise.all([
          apiRequest("/budgets"),
          apiRequest("/categories"),
          apiRequest("/transactions"),
        ]);
        console.log("Budget response:", budgetData);
        console.log("First budget:", (budgetData as any).budgets[0]);

        const budgetResponse = budgetData as {
          budgets: BudgetI[];
        };

        const categoryResponse = categoryData as {
          categories: CategoryI[];
        };

        const transactionResponse = transactionData as {
          transactions: TransactionI[];
        };

        setBudgets(budgetResponse.budgets);
        setCategories(categoryResponse.categories);
        setTransactions(transactionResponse.transactions);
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

    fetchBudgetData();
  }, [refreshKey]);

  // Calculate expenses for a particular budget
  function getBudgetSpent(budget: BudgetI): number {
    let totalSpent = 0;

    transactions.forEach((transaction) => {
      const transactionDate = new Date(transaction.date);

      if (
        transaction.type === "expense" &&
        transaction.category._id === budget.category._id &&
        transactionDate.getMonth() + 1 === budget.month &&
        transactionDate.getFullYear() === budget.year
      ) {
        totalSpent += transaction.amount;
      }
    });

    return totalSpent;
  }

  // Apply month and year filters
  const filteredBudgets = budgets.filter((budget) => {
    const matchesMonth =
      monthFilter === "all" || budget.month === Number(monthFilter);

    const matchesYear =
      yearFilter === "all" || budget.year === Number(yearFilter);

    return matchesMonth && matchesYear;
  });

  // Calculate summary values for filtered budgets
  const totalBudget = filteredBudgets.reduce(
    (total, budget) => total + budget.amount,
    0,
  );

  const totalSpent = filteredBudgets.reduce(
    (total, budget) => total + getBudgetSpent(budget),
    0,
  );

  const remainingBudget = totalBudget - totalSpent;

  // Available years for filtering
  const availableYears = [
    ...new Set(budgets.map((budget) => budget.year)),
  ].sort((a, b) => b - a);

  // Open Add Budget modal
  function openAddModal() {
    setEditingBudget(null);
    setIsModalOpen(true);
  }

  // Open Edit Budget modal
  function openEditModal(budget: BudgetI) {
    setEditingBudget(budget);
    setIsModalOpen(true);
  }

  // Close modal
  function closeModal() {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingBudget(null);
  }

  // Create or Update budget
  async function handleBudgetSubmit(
    budgetData: BudgetFormDataI,
  ): Promise<void> {
    try {
      setSubmitting(true);

      if (editingBudget) {
        await apiRequest(`/budgets/${editingBudget._id}`, "PUT", budgetData);
      } else {
        await apiRequest("/budgets", "POST", budgetData);
      }

      setRefreshKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  }

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#f7f8f5] lg:flex-row">
      <Sidebar />

      <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
        <Header />

        {/* Page Heading */}
        <section className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.15em] text-[#89938b]">
              MONEY MANAGEMENT
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
              Budgets
            </h1>

            <p className="mt-2 text-sm text-[#89938b]">
              Plan your spending and stay within your limits.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="flex cursor-pointer w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203c2e] sm:w-fit"
          >
            <span className="text-lg leading-none">+</span>
            Create Budget
          </button>
        </section>

        {/* Loading and Error */}
        {loading ?
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#e9ede7] bg-white">
            <p className="text-sm text-[#929b92]">Loading budgets...</p>
          </div>
        : error ?
          <div className="rounded-2xl border border-red-100 bg-white p-6 text-center sm:p-8">
            <p className="break-words text-sm font-medium text-red-500">
              {error}
            </p>
          </div>
        : <>
            {/* Summary Cards */}
            <section className="mb-6 grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:mb-8 sm:gap-4 xl:grid-cols-3">
              {/* Total Budget */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Total Budget
                </p>

                <h2 className="mt-4 break-words text-xl font-bold text-[#29352c] sm:text-2xl">
                  {formatCurrency(totalBudget)}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Across selected budgets
                </p>
              </div>

              {/* Total Spent */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                <p className="text-sm font-medium text-[#89938b]">
                  Total Spent
                </p>

                <h2 className="mt-4 break-words text-xl font-bold text-[#cf7654] sm:text-2xl">
                  {formatCurrency(totalSpent)}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Expenses recorded so far
                </p>
              </div>

              {/* Remaining Budget */}
              <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5 min-[380px]:col-span-2 xl:col-span-1">
                <p className="text-sm font-medium text-[#89938b]">
                  Remaining Budget
                </p>

                <h2
                  className={`mt-4 break-words text-xl font-bold sm:text-2xl ${
                    remainingBudget < 0 ? "text-red-500" : "text-[#398052]"
                  }`}
                >
                  {formatCurrency(remainingBudget)}
                </h2>

                <p className="mt-2 text-xs text-[#929b92]">
                  Budget minus actual expenses
                </p>
              </div>
            </section>

            {/* Budget Filters and List */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
              {/* Section Header */}
              <div className="flex flex-col justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
                <div className="min-w-0">
                  <h2 className="font-semibold text-[#29352c]">Your Budgets</h2>

                  <p className="mt-1 text-xs text-[#929b92]">
                    Monitor category-wise spending limits.
                  </p>
                </div>

                <span className="w-fit shrink-0 rounded-full bg-[#eaf0e9] px-3 py-1 text-xs font-semibold text-[#294b3a]">
                  {filteredBudgets.length} Budgets
                </span>
              </div>

              {/* Filters */}
              <div className="grid min-w-0 grid-cols-1 gap-3 border-b border-[#edf0eb] p-4 sm:grid-cols-2 sm:p-5">
                <select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#56645a] outline-none transition focus:border-[#294b3a]"
                >
                  <option value="all">All Months</option>

                  {months.map((month, index) => (
                    <option key={month} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>

                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="w-full min-w-0 rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#56645a] outline-none transition focus:border-[#294b3a]"
                >
                  <option value="all">All Years</option>

                  {availableYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Cards */}
              <div className="grid min-w-0 grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-2">
                {filteredBudgets.length === 0 ?
                  <div className="col-span-full flex min-h-64 flex-col items-center justify-center text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0f2ed] text-3xl text-[#718074]">
                      ◷
                    </div>

                    <p className="mt-4 text-sm font-semibold text-[#39463c]">
                      No budgets found
                    </p>

                    <p className="mt-2 max-w-xs text-xs leading-5 text-[#929b92]">
                      Create a budget to start monitoring your expenses.
                    </p>
                  </div>
                : filteredBudgets.map((budget) => {
                    const spent = getBudgetSpent(budget);
                    const remaining = budget.amount - spent;

                    const percentage =
                      budget.amount > 0 ? (spent / budget.amount) * 100 : 0;

                    const progressWidth = Math.min(percentage, 100);

                    const overBudget = spent > budget.amount;

                    return (
                      <div
                        key={budget._id}
                        className="min-w-0 rounded-2xl border border-[#e9ede7] p-4 transition duration-200 hover:border-[#d7e1d5] hover:shadow-sm sm:p-5"
                      >
                        {/* Budget Heading */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf0e9] text-lg font-semibold text-[#294b3a] sm:h-11 sm:w-11">
                              {budget.category?.name?.charAt(0).toUpperCase() ||
                                "B"}
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate font-semibold text-[#29352c]">
                                {budget.category?.name || "Unknown Category"}
                              </h3>

                              <p className="mt-1 text-xs text-[#929b92]">
                                {months[budget.month - 1]} {budget.year}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openEditModal(budget)}
                            className="shrink-0 cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold text-[#294b3a] transition hover:bg-[#eaf0e9]"
                          >
                            Edit
                          </button>
                        </div>

                        {/* Amount Details */}
                        <div className="mt-6 grid grid-cols-2 gap-3">
                          <div className="min-w-0">
                            <p className="text-xs text-[#929b92]">
                              Amount Spent
                            </p>

                            <p className="mt-1 break-words text-lg font-bold text-[#29352c] sm:text-xl">
                              {formatCurrency(spent)}
                            </p>
                          </div>

                          <div className="min-w-0 text-right">
                            <p className="text-xs text-[#929b92]">
                              Budget Limit
                            </p>

                            <p className="mt-1 break-words text-sm font-semibold text-[#56645a] sm:text-base">
                              {formatCurrency(budget.amount)}
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#778078]">
                              {percentage.toFixed(1)}% used
                            </span>

                            <span
                              className={`shrink-0 text-xs font-semibold ${
                                overBudget ? "text-red-500" : "text-[#398052]"
                              }`}
                            >
                              {overBudget ? "Over budget" : "On track"}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#edf0eb]">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                overBudget ? "bg-red-500" : "bg-[#398052]"
                              }`}
                              style={{ width: `${progressWidth}%` }}
                            />
                          </div>
                        </div>

                        {/* Remaining Amount */}
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                          <span className="text-xs text-[#929b92]">
                            {overBudget ? "Exceeded by" : "Remaining"}
                          </span>

                          <span
                            className={`text-right text-sm font-bold ${
                              overBudget ? "text-red-500" : "text-[#398052]"
                            }`}
                          >
                            {formatCurrency(Math.abs(remaining))}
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
                  Showing {filteredBudgets.length} budgets
                </p>
              </div>
            </section>
          </>
        }

        {/* Add / Edit Budget Modal */}
        <BudgetModal
          isOpen={isModalOpen}
          onClose={closeModal}
          budget={editingBudget}
          categories={categories}
          onSubmit={handleBudgetSubmit}
          submitting={submitting}
        />
      </main>
    </div>
  );
}

export default Budgets;
