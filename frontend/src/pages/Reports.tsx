import { useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import MonthlyReport from "../components/MonthlyReport";
import CustomReport from "../components/CustomReport";

import apiRequest from "../services/api";

import type { ReportDataI } from "../types/report";

type ReportMode = "monthly" | "custom";

function Reports() {
  const today = new Date();

  // Report mode
  const [reportMode, setReportMode] = useState<ReportMode>("monthly");

  // Monthly report filters
  const [month, setMonth] = useState<string>(String(today.getMonth() + 1));

  const [year, setYear] = useState<string>(String(today.getFullYear()));

  // Custom report filters
  const [startDate, setStartDate] = useState<string>(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-01`,
  );

  const [endDate, setEndDate] = useState<string>(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
  );

  // Report data and states
  const [report, setReport] = useState<ReportDataI | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Generate monthly or custom report
  async function generateReport() {
    try {
      setLoading(true);
      setError(null);
      setReport(null);

      let endpoint = "";

      if (reportMode === "monthly") {
        const params = new URLSearchParams();

        params.append("month", month);
        params.append("year", year);

        endpoint = `/reports/monthly?${params.toString()}`;
      } else {
        if (startDate > endDate) {
          throw new Error("Start date cannot be after end date");
        }

        const params = new URLSearchParams();

        params.append("startDate", startDate);
        params.append("endDate", endDate);

        endpoint = `/reports/custom?${params.toString()}`;
      }

      const response = (await apiRequest(endpoint)) as
        | ReportDataI
        | { message: string; report: ReportDataI };

      const reportData = "report" in response ? response.report : response;

      setReport(reportData);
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
        <section className="mb-6 sm:mb-8">
          <p className="text-xs font-semibold tracking-[0.15em] text-[#89938b]">
            FINANCIAL INSIGHTS
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#202c25] sm:text-3xl">
            Reports
          </h1>

          <p className="mt-2 text-sm text-[#89938b]">
            Understand your income, expenses, and financial activity.
          </p>
        </section>

        {/* Report Selection */}
        <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white">
          {/* Mode Selection */}
          <div className="flex border-b border-[#edf0eb] p-2">
            <button
              type="button"
              onClick={() => {
                setReportMode("monthly");
                setReport(null);
                setError(null);
              }}
              className={`min-w-0 flex-1  cursor-pointer rounded-xl px-2 py-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                reportMode === "monthly" ?
                  "bg-[#eaf0e9] text-[#294b3a]"
                : "text-[#89938b] hover:bg-[#fafbf9]"
              }`}
            >
              Monthly Report
            </button>

            <button
              type="button"
              onClick={() => {
                setReportMode("custom");
                setReport(null);
                setError(null);
              }}
              className={`min-w-0 flex-1 cursor-pointer rounded-xl px-2 py-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                reportMode === "custom" ?
                  "bg-[#eaf0e9] text-[#294b3a]"
                : "text-[#89938b] hover:bg-[#fafbf9]"
              }`}
            >
              Custom Report
            </button>
          </div>

          {/* Filters */}
          <div className="p-4 sm:p-6">
            {reportMode === "monthly" ?
              <MonthlyReport
                month={month}
                year={year}
                onMonthChange={setMonth}
                onYearChange={setYear}
                onGenerate={generateReport}
                loading={loading}
              />
            : <CustomReport
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                onGenerate={generateReport}
                loading={loading}
              />
            }
          </div>
        </section>

        {/* Error Message */}
        {error && (
          <div className="mt-5 rounded-xl border border-red-100 bg-white px-4 py-4 sm:mt-6 sm:px-5">
            <p className="break-words text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="mt-5 flex min-h-56 items-center justify-center rounded-2xl border border-[#e9ede7] bg-white px-4 sm:mt-6 sm:min-h-64">
            <p className="text-center text-sm text-[#929b92]">
              Generating your report...
            </p>
          </div>
        )}

        {/* Report Results */}
        {!loading && report && (
          <>
            {/* Report Summary Cards */}
            <section className="mt-6 sm:mt-8">
              <div className="mb-4">
                <h2 className="font-semibold text-[#29352c]">Report Summary</h2>

                <p className="mt-1 break-words text-xs text-[#929b92]">
                  {reportMode === "monthly" ?
                    `${month}/${year} report`
                  : `${startDate} to ${endDate}`}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                {/* Income */}
                <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                  <p className="text-sm font-medium text-[#89938b]">
                    Total Income
                  </p>

                  <h3 className="mt-3 break-words text-xl font-bold text-[#398052] sm:mt-4 sm:text-2xl">
                    {formatCurrency(report.totalIncome)}
                  </h3>
                </div>

                {/* Expenses */}
                <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                  <p className="text-sm font-medium text-[#89938b]">
                    Total Expenses
                  </p>

                  <h3 className="mt-3 break-words text-xl font-bold text-[#cf7654] sm:mt-4 sm:text-2xl">
                    {formatCurrency(report.totalExpenses)}
                  </h3>
                </div>

                {/* Balance */}
                <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                  <p className="text-sm font-medium text-[#89938b]">Balance</p>

                  <h3
                    className={`mt-3 break-words text-xl font-bold sm:mt-4 sm:text-2xl ${
                      report.balance >= 0 ? "text-[#398052]" : "text-red-500"
                    }`}
                  >
                    {formatCurrency(report.balance)}
                  </h3>
                </div>

                {/* Transactions */}
                <div className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-5">
                  <p className="text-sm font-medium text-[#89938b]">
                    Transactions
                  </p>

                  <h3 className="mt-3 text-xl font-bold text-[#29352c] sm:mt-4 sm:text-2xl">
                    {report.totalTransactions}
                  </h3>
                </div>
              </div>
            </section>

            {/* Transactions Table */}
            <section className="mt-6 w-full min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white sm:mt-8">
              {/* Table Header */}
              <div className="border-b border-[#edf0eb] px-4 py-4 sm:px-6 sm:py-5">
                <h2 className="font-semibold text-[#29352c]">
                  Report Transactions
                </h2>

                <p className="mt-1 text-xs text-[#929b92]">
                  All transactions included in this report.
                </p>
              </div>

              {/* Table */}
              <div className="w-full max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[700px] text-left">
                  <thead className="bg-[#fafbf9]">
                    <tr className="border-b border-[#edf0eb] text-[11px] font-semibold uppercase tracking-wider text-[#929b92]">
                      <th className="px-6 py-4">Transaction</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Type</th>
                      <th className="px-6 py-4 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {report.transactions.length === 0 ?
                      <tr>
                        <td colSpan={5} className="px-6 py-20 text-center">
                          <p className="text-sm font-semibold text-[#39463c]">
                            No transactions found
                          </p>

                          <p className="mt-2 text-xs text-[#929b92]">
                            There are no transactions for this period.
                          </p>
                        </td>
                      </tr>
                    : report.transactions.map((transaction) => (
                        <tr
                          key={transaction._id}
                          className="border-b border-[#edf0eb] transition hover:bg-[#fafbf9]"
                        >
                          <td className="max-w-[260px] px-6 py-4">
                            <p className="truncate text-sm font-semibold text-[#29352c]">
                              {transaction.title}
                            </p>

                            <p className="mt-1 truncate text-xs text-[#929b92]">
                              {transaction.description || "No description"}
                            </p>
                          </td>

                          <td className="px-6 py-4">
                            <span className="whitespace-nowrap rounded-lg bg-[#f0f2ed] px-3 py-1.5 text-xs font-medium text-[#56645a]">
                              {transaction.category.name}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-6 py-4 text-sm text-[#778078]">
                            {new Date(transaction.date).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </td>

                          <td className="px-6 py-4">
                            <span
                              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                                transaction.type === "income" ?
                                  "bg-[#eaf3ec] text-[#398052]"
                                : "bg-[#f9ece7] text-[#cf7654]"
                              }`}
                            >
                              {transaction.type}
                            </span>
                          </td>

                          <td
                            className={`whitespace-nowrap px-6 py-4 text-right text-sm font-bold ${
                              transaction.type === "income" ?
                                "text-[#398052]"
                              : "text-[#cf7654]"
                            }`}
                          >
                            {transaction.type === "income" ? "+" : "-"}₹
                            {transaction.amount.toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="border-t border-[#edf0eb] px-4 py-4 sm:px-6">
                <p className="text-xs text-[#929b92]">
                  {report.totalTransactions} transactions in this report
                </p>
              </div>
            </section>
          </>
        )}

        {/* Initial State */}
        {!loading && !error && !report && (
          <div className="mt-5 flex min-h-56 flex-col items-center justify-center rounded-2xl border border-[#e9ede7] bg-white px-4 text-center sm:mt-6 sm:min-h-64 sm:px-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf0e9] text-2xl text-[#294b3a]">
              ▤
            </div>

            <p className="mt-4 text-sm font-semibold text-[#39463c]">
              Generate your financial report
            </p>

            <p className="mt-2 max-w-xs text-xs leading-5 text-[#929b92]">
              Choose a month or custom date range to view your financial
              activity.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Reports;
