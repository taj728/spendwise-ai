import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import AddTransactionModal, {
  type CreateTransactionDataI,
} from "../components/AddTransactionModal";

import EditTransactionModal, {
  type UpdateTransactionDataI,
} from "../components/EditTransactionModal";

import DeleteTransactionModal from "../components/DeleteTransactionModal";

import apiRequest from "../services/api";

import type { TransactionI } from "../types/transaction";
import type { CategoryI } from "../types/category";

function Transactions() {
  const [transactions, setTransactions] = useState<TransactionI[]>([]);
  const [categories, setCategories] = useState<CategoryI[]>([]);

  const [keyword, setKeyword] = useState<string>("");
  const [type, setType] = useState<string>("all");
  const [category, setCategory] = useState<string>("all");

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Add, Edit and Delete modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const [editingTransaction, setEditingTransaction] =
    useState<TransactionI | null>(null);

  const [deletingTransaction, setDeletingTransaction] =
    useState<TransactionI | null>(null);

  // Loading states
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Refresh transaction list
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Reduce time between each call using debouncing
  const [debouncedKeyword, setDebouncedKeyword] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 500);

    return () => clearTimeout(timer);
  }, [keyword]);

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        const data = (await apiRequest("/categories")) as {
          categories: CategoryI[];
        };

        setCategories(data.categories);
      } catch (err) {
        if (err instanceof Error) {
          console.error(err.message);
        } else {
          console.error("Something went wrong");
        }
      }
    }

    fetchCategories();
  }, []);

  // Fetch transactions whenever filters or refreshKey changes
  useEffect(() => {
    async function fetchTransactions() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();

        if (debouncedKeyword.trim()) {
          params.append("keyword", debouncedKeyword.trim());
        }
        if (type !== "all") {
          params.append("type", type);
        }

        if (category !== "all") {
          params.append("category", category);
        }

        const queryString = params.toString();
        const endpoint =
          queryString ? `/transactions?${queryString}` : "/transactions";

        const data = (await apiRequest(endpoint)) as {
          message: string;
          transactions: TransactionI[];
        };

        setTransactions(data.transactions);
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

    fetchTransactions();
  }, [debouncedKeyword, type, category, refreshKey]);

  // Create transaction
  async function handleAddTransaction(
    transactionData: CreateTransactionDataI,
  ): Promise<void> {
    try {
      setSubmitting(true);

      await apiRequest("/transactions", "POST", transactionData);

      setRefreshKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  }

  // Update transaction
  async function handleUpdateTransaction(
    id: string,
    updatedData: UpdateTransactionDataI,
  ): Promise<void> {
    try {
      setSubmitting(true);

      await apiRequest(`/transactions/${id}`, "PUT", updatedData);

      setRefreshKey((prev) => prev + 1);
    } finally {
      setSubmitting(false);
    }
  }

  // Delete transaction
  async function handleDeleteTransaction(id: string): Promise<void> {
    try {
      setDeleting(true);

      await apiRequest(`/transactions/${id}`, "DELETE");

      setRefreshKey((prev) => prev + 1);
    } finally {
      setDeleting(false);
    }
  }

  // Clear filters
  function clearFilters() {
    setKeyword("");
    setType("all");
    setCategory("all");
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
              MONEY MANAGEMENT
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
              Transactions
            </h1>

            <p className="mt-2 text-sm text-[#89938b]">
              Manage and keep track of your income and expenses.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex cursor-pointer w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:bg-[#203c2e] sm:w-fit"
          >
            <span className="text-lg leading-none">+</span>
            Add Transaction
          </button>
        </section>

        {/* Transactions Table */}
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
          {/* Table Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
            <div className="min-w-0">
              <h2 className="font-semibold text-[#29352c]">All Transactions</h2>

              <p className="mt-1 text-xs text-[#929b92]">
                View and manage your financial activity.
              </p>
            </div>

            <span className="w-fit shrink-0 rounded-full bg-[#eaf0e9] px-3 py-1 text-xs font-semibold text-[#294b3a]">
              {transactions.length} Transactions
            </span>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 gap-3 border-b border-[#edf0eb] p-4 sm:grid-cols-2 sm:p-5 xl:grid-cols-4">
            <input
              type="text"
              placeholder="Search by title..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="min-w-0 w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#29352c] outline-none transition focus:border-[#294b3a] focus:ring-2 focus:ring-[#294b3a]/10"
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="min-w-0 w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#56645a] outline-none transition focus:border-[#294b3a]"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-w-0 w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#56645a] outline-none transition focus:border-[#294b3a]"
            >
              <option value="all">All Categories</option>

              {categories.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="w-full rounded-xl border border-[#e5eae3] px-4 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] hover:text-[#294b3a]"
            >
              Clear Filters
            </button>
          </div>

          {/* Transactions Table */}
          <div className="w-full max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-[#fafbf9]">
                <tr className="border-b border-[#edf0eb] text-[11px] font-semibold uppercase tracking-wider text-[#929b92]">
                  <th className="whitespace-nowrap px-5 py-4 sm:px-6">
                    Transaction
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 sm:px-6">
                    Category
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 sm:px-6">Date</th>

                  <th className="whitespace-nowrap px-5 py-4 sm:px-6">Type</th>

                  <th className="whitespace-nowrap px-5 py-4 text-right sm:px-6">
                    Amount
                  </th>

                  <th className="whitespace-nowrap px-5 py-4 text-center sm:px-6">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ?
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <p className="text-sm text-[#929b92]">
                        Loading transactions...
                      </p>
                    </td>
                  </tr>
                : error ?
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <p className="text-sm font-medium text-red-500">
                        {error}
                      </p>
                    </td>
                  </tr>
                : transactions.length === 0 ?
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0f2ed] text-3xl text-[#718074]">
                        ⇄
                      </div>

                      <p className="mt-4 text-sm font-semibold text-[#39463c]">
                        No transactions found
                      </p>

                      <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[#929b92]">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                : transactions.map((transaction) => (
                    <tr
                      key={transaction._id}
                      className="border-b border-[#edf0eb] transition hover:bg-[#fafbf9]"
                    >
                      <td className="max-w-[260px] px-5 py-4 sm:px-6">
                        <p className="truncate text-sm font-semibold text-[#29352c]">
                          {transaction.title}
                        </p>

                        <p className="mt-1 truncate text-xs text-[#929b92]">
                          {transaction.description || "No description"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span className="rounded-lg bg-[#f0f2ed] px-3 py-1.5 text-xs font-medium text-[#56645a]">
                          {transaction.category.name}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-[#778078] sm:px-6">
                        {new Date(transaction.date).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            transaction.type === "income" ?
                              "bg-[#eaf3ec] text-[#398052]"
                            : "bg-[#f9ece7] text-[#cf7654]"
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td
                        className={`whitespace-nowrap px-5 py-4 text-right text-sm font-bold sm:px-6 ${
                          transaction.type === "income" ?
                            "text-[#398052]"
                          : "text-[#cf7654]"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}₹
                        {transaction.amount.toLocaleString("en-IN")}
                      </td>

                      {/* Edit and Delete Actions */}
                      <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTransaction(transaction)}
                            className="rounded-lg cursor-pointer px-3 py-2 text-xs font-semibold text-[#294b3a] transition hover:bg-[#eaf0e9]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingTransaction(transaction)}
                            className="rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                }
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#edf0eb] px-4 py-4 sm:px-6">
            <p className="text-xs text-[#929b92]">
              Showing {transactions.length} transactions
            </p>

            <p className="text-xs font-medium text-[#89938b]">SpendWise AI</p>
          </div>
        </section>

        {/* Add Transaction Modal */}
        <AddTransactionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          categories={categories}
          onSubmit={handleAddTransaction}
          submitting={submitting}
        />

        {/* Edit Transaction Modal */}
        <EditTransactionModal
          isOpen={editingTransaction !== null}
          onClose={() => setEditingTransaction(null)}
          transaction={editingTransaction}
          categories={categories}
          onSubmit={handleUpdateTransaction}
          submitting={submitting}
        />

        {/* Delete Transaction Modal */}
        <DeleteTransactionModal
          isOpen={deletingTransaction !== null}
          onClose={() => setDeletingTransaction(null)}
          transaction={deletingTransaction}
          onSubmit={handleDeleteTransaction}
          deleting={deleting}
        />
      </main>
    </div>
  );
}

export default Transactions;
