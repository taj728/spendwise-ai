import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import apiRequest from "../services/api";
import type { CategoryI } from "../types/category";

type CategoryType = "income" | "expense";

function Categories() {
  const [categories, setCategories] = useState<CategoryI[]>([]);

  const [search, setSearch] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Add and Edit modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingCategory, setEditingCategory] = useState<CategoryI | null>(
    null,
  );

  const [name, setName] = useState<string>("");
  const [type, setType] = useState<CategoryType>("expense");

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete confirmation states
  const [deletingCategory, setDeletingCategory] = useState<CategoryI | null>(
    null,
  );

  const [deleting, setDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Refresh category list
  const [refreshKey, setRefreshKey] = useState<number>(0);

  // Fetch categories
  useEffect(() => {
    async function fetchCategories() {
      try {
        setLoading(true);
        setError(null);

        const data = (await apiRequest("/categories")) as {
          message: string;
          categories: CategoryI[];
        };

        setCategories(data.categories);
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

    fetchCategories();
  }, [refreshKey]);

  // Open Add Category modal
  function openAddModal() {
    setEditingCategory(null);
    setName("");
    setType("expense");
    setFormError(null);
    setIsModalOpen(true);
  }

  // Open Edit Category modal
  function openEditModal(category: CategoryI) {
    setEditingCategory(category);
    setName(category.name);
    setType(category.type);
    setFormError(null);
    setIsModalOpen(true);
  }

  // Close Add/Edit modal
  function closeFormModal() {
    if (submitting) return;

    setIsModalOpen(false);
    setEditingCategory(null);
    setName("");
    setType("expense");
    setFormError(null);
  }

  // Create or Update Category
  async function handleCategorySubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setSubmitting(true);
      setFormError(null);

      const categoryData = {
        name: name.trim(),
        type,
      };

      if (editingCategory) {
        await apiRequest(
          `/categories/${editingCategory._id}`,
          "PUT",
          categoryData,
        );
      } else {
        await apiRequest("/categories", "POST", categoryData);
      }

      setIsModalOpen(false);
      setEditingCategory(null);
      setName("");
      setType("expense");

      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError("Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Delete Category
  async function handleDeleteCategory() {
    if (!deletingCategory) return;

    try {
      setDeleting(true);
      setDeleteError(null);

      await apiRequest(`/categories/${deletingCategory._id}`, "DELETE");

      setDeletingCategory(null);
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      if (err instanceof Error) {
        setDeleteError(err.message);
      } else {
        setDeleteError("Something went wrong");
      }
    } finally {
      setDeleting(false);
    }
  }

  // Filter categories by search and type
  const filteredCategories = categories.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesType = filterType === "all" || item.type === filterType;

    return matchesSearch && matchesType;
  });

  // Category counts
  const incomeCount = categories.filter(
    (item) => item.type === "income",
  ).length;

  const expenseCount = categories.filter(
    (item) => item.type === "expense",
  ).length;

  const inputClass =
    "w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#29352c] outline-none transition placeholder:text-[#a1aaa2] focus:border-[#294b3a] focus:ring-2 focus:ring-[#294b3a]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#39463c]";

  return (
    <div className="min-h-screen bg-[#f7f8f5] md:flex">
      <Sidebar />

      <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <Header />

        {/* Page Heading */}
        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold tracking-[0.15em] text-[#89938b]">
              MONEY MANAGEMENT
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
              Categories
            </h1>

            <p className="mt-2 text-sm text-[#89938b]">
              Organize your income and expenses.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203c2e]"
          >
            <span className="text-lg leading-none">+</span>
            Add Category
          </button>
        </section>

        {/* Category Summary */}
        <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e9ede7] bg-white p-5">
            <p className="text-sm font-medium text-[#89938b]">
              Income Categories
            </p>

            <p className="mt-3 text-2xl font-bold text-[#398052]">
              {incomeCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e9ede7] bg-white p-5">
            <p className="text-sm font-medium text-[#89938b]">
              Expense Categories
            </p>

            <p className="mt-3 text-2xl font-bold text-[#cf7654]">
              {expenseCount}
            </p>
          </div>
        </section>

        {/* Categories Table */}
        <section className="overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
          {/* Table Header */}
          <div className="flex flex-col justify-between gap-2 border-b border-[#edf0eb] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <h2 className="font-semibold text-[#29352c]">All Categories</h2>

              <p className="mt-1 text-xs text-[#929b92]">
                View and manage your categories.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#eaf0e9] px-3 py-1 text-xs font-semibold text-[#294b3a]">
              {filteredCategories.length} Categories
            </span>
          </div>

          {/* Search and Filter */}
          <div className="grid grid-cols-1 gap-3 border-b border-[#edf0eb] p-5 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass}
            />

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className={inputClass}
            >
              <option value="all">All Categories</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          {/* Categories Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[150] text-left">
              <thead className="bg-[#fafbf9]">
                <tr className="border-b border-[#edf0eb] text-[11px] font-semibold uppercase tracking-wider text-[#929b92]">
                  <th className="px-6 py-4">Category Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ?
                  <tr>
                    <td colSpan={3} className="px-6 py-20 text-center">
                      <p className="text-sm text-[#929b92]">
                        Loading categories...
                      </p>
                    </td>
                  </tr>
                : error ?
                  <tr>
                    <td colSpan={3} className="px-6 py-20 text-center">
                      <p className="text-sm text-red-500">{error}</p>
                    </td>
                  </tr>
                : filteredCategories.length === 0 ?
                  <tr>
                    <td colSpan={3} className="px-6 py-20 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f0f2ed] text-3xl text-[#718074]">
                        ◈
                      </div>

                      <p className="mt-4 text-sm font-semibold text-[#39463c]">
                        No categories found
                      </p>

                      <p className="mt-2 text-xs text-[#929b92]">
                        Try a different search or add a new category.
                      </p>
                    </td>
                  </tr>
                : filteredCategories.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-[#edf0eb] transition hover:bg-[#fafbf9]"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0f2ed] text-lg text-[#294b3a]">
                            {item.type === "income" ? "↙" : "↗"}
                          </div>

                          <p className="text-sm font-semibold text-[#29352c]">
                            {item.name}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                            item.type === "income" ?
                              "bg-[#eaf3ec] text-[#398052]"
                            : "bg-[#f9ece7] text-[#cf7654]"
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="rounded-lg px-3 py-2 text-xs font-semibold text-[#294b3a] transition hover:bg-[#eaf0e9]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError(null);
                              setDeletingCategory(item);
                            }}
                            className="rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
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
          <div className="flex items-center justify-between border-t border-[#edf0eb] px-5 py-4 sm:px-6">
            <p className="text-xs text-[#929b92]">
              Showing {filteredCategories.length} categories
            </p>

            <p className="text-xs font-medium text-[#89938b]">SpendWise AI</p>
          </div>
        </section>

        {/* Add / Edit Category Modal */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251d]/50 p-4 backdrop-blur-sm"
            onClick={closeFormModal}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="category-modal-title"
              className="w-full max-w-md rounded-2xl border border-[#e9ede7] bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5">
                <div>
                  <h2
                    id="category-modal-title"
                    className="text-xl font-bold text-[#202c25]"
                  >
                    {editingCategory ? "Edit Category" : "Add Category"}
                  </h2>

                  <p className="mt-1 text-xs text-[#929b92]">
                    Manage your financial categories.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeFormModal}
                  aria-label="Close modal"
                  disabled={submitting}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-[#89938b] transition hover:bg-[#f0f2ed] disabled:opacity-50"
                >
                  ×
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleCategorySubmit} className="p-6">
                <div className="space-y-5">
                  <div>
                    <label htmlFor="category-name" className={labelClass}>
                      Category Name
                    </label>

                    <input
                      id="category-name"
                      type="text"
                      placeholder="e.g. Food, Salary, Travel"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="category-type" className={labelClass}>
                      Category Type
                    </label>

                    <select
                      id="category-type"
                      value={type}
                      onChange={(e) => setType(e.target.value as CategoryType)}
                      className={inputClass}
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                    {formError}
                  </p>
                )}

                {/* Form Actions */}
                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#edf0eb] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeFormModal}
                    disabled={submitting}
                    className="rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting || !name.trim()}
                    className="rounded-xl bg-[#294b3a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ?
                      "Saving..."
                    : editingCategory ?
                      "Save Changes"
                    : "Add Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deletingCategory && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251d]/50 p-4 backdrop-blur-sm"
            onClick={() => {
              if (!deleting) setDeletingCategory(null);
            }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-category-title"
              className="w-full max-w-md rounded-2xl border border-[#e9ede7] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl text-red-500">
                ×
              </div>

              <h2
                id="delete-category-title"
                className="mt-5 text-lg font-bold text-[#202c25]"
              >
                Delete Category?
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#89938b]">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-[#39463c]">
                  {deletingCategory.name}
                </span>
                ? This action cannot be undone.
              </p>

              {deleteError && (
                <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                  {deleteError}
                </p>
              )}

              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDeletingCategory(null)}
                  disabled={deleting}
                  className="rounded-xl border border-[#e5eae3] px-5 py-3 text-sm font-semibold text-[#56645a] transition hover:bg-[#f0f2ed] disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDeleteCategory}
                  disabled={deleting}
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? "Deleting..." : "Delete Category"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Categories;
