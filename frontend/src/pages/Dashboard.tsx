import { useEffect, useState } from "react";
import apiRequest from "../services/api";
import type { DashboardI } from "../types/dashboard";
import Header from "../components/Header.tsx";
import Sidebar from "../components/Sidebar";
import MonthlyOverview from "../components/MonthlyOverview.tsx";
import SpendingBreakdown from "../components/SpendingBreakdown.tsx";
import ReactMarkdown from "react-markdown";

interface SummaryCardsI {
  title: string;
  value: string;
  description: string;
  icon: string;
  color: string;
}

interface AIInsightsI {
  message: string;
  insights: string;
}

interface AIRecommendationsI {
  message: string;
  recommendations: string;
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardI | null>(null);
  const [aiInsights, setAIInsights] = useState<string>("");
  const [aiRecommendations, setAIRecommendations] = useState<string>("");

  const [aiLoading, setAILoading] = useState<boolean>(true);

  async function fetchDashboard() {
    try {
      const data = (await apiRequest("/dashboard")) as DashboardI;
      setDashboardData(data);
    } catch (err) {
      if (err instanceof Error) {
        console.error(err.message);
      } else {
        console.error("Something went wrong");
      }
    }
  }

  async function fetchAIInsights() {
    try {
      const data = (await apiRequest("/ai/insights")) as AIInsightsI;
      setAIInsights(data.insights);
    } catch (err) {
      console.error("Failed to fetch AI insights", err);
    }
  }

  async function fetchAIRecommendations() {
    try {
      const data = (await apiRequest(
        "/ai/recommendations",
      )) as AIRecommendationsI;

      setAIRecommendations(data.recommendations);
    } catch (err) {
      console.error("Failed to fetch AI recommendations", err);
    }
  }

  async function fetchAIData() {
    setAILoading(true);

    await Promise.all([fetchAIInsights(), fetchAIRecommendations()]);

    setAILoading(false);
  }

  useEffect(() => {
    fetchDashboard();
    fetchAIData();
  }, []);

  const summaryCards: SummaryCardsI[] = [
    {
      title: "Total Balance",
      value:
        dashboardData ?
          `₹${dashboardData.balance.toLocaleString("en-IN")}`
        : "—",
      description: "Your available balance",
      icon: "₹",
      color: "bg-[#eaf0e9] text-[#294b3a]",
    },
    {
      title: "Total Income",
      value:
        dashboardData ?
          `₹${dashboardData.totalIncome.toLocaleString("en-IN")}`
        : "—",
      description: "Money received",
      icon: "↗",
      color: "bg-[#eaf3ec] text-[#398052]",
    },
    {
      title: "Total Expenses",
      value:
        dashboardData ?
          `₹${dashboardData.totalExpenses.toLocaleString("en-IN")}`
        : "—",
      description: "Money spent",
      icon: "↘",
      color: "bg-[#f9ece7] text-[#cf7654]",
    },
    {
      title: "Transactions",
      value: dashboardData ? String(dashboardData.totalTransactions) : "—",
      description: "Total recorded transactions",
      icon: "#",
      color: "bg-[#f0edf7] text-[#76629a]",
    },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#f7f8f5] lg:flex-row">
      <Sidebar />

      <main className="w-full min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-9">
        {/* Page Heading */}
        <Header />

        {/* Summary Cards */}
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#29352c]">
              Financial Summary
            </h2>

            <span className="shrink-0 text-xs text-[#929b92]">All time</span>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {summaryCards.map((card) => (
              <div
                key={card.title}
                className="min-w-0 rounded-2xl border border-[#e9ede7] bg-white p-4 transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium text-[#89938b]">
                    {card.title}
                  </p>

                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg font-semibold sm:h-10 sm:w-10 ${card.color}`}
                  >
                    {card.icon}
                  </span>
                </div>

                <h3 className="mt-5 break-words text-xl font-bold tracking-tight text-[#202c25] sm:text-2xl">
                  {card.value}
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#929b92]">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* AI Insights and Recommendations */}
        <section className="mt-6 grid min-w-0 grid-cols-1 gap-4 lg:mt-8 lg:gap-5 xl:grid-cols-2">
          {/* AI Insights */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-6">
            <div className="mb-4 flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf0e9] text-xl">
                ✨
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold text-[#29352c]">
                  AI Financial Insights
                </h2>

                <p className="text-xs text-[#929b92]">
                  Understand your spending habits
                </p>
              </div>
            </div>

            {aiLoading ?
              <p className="text-sm text-[#929b92]">Generating insights...</p>
            : <div className="min-w-0 break-words text-sm leading-7 text-[#566258] [overflow-wrap:anywhere] [&_h1]:mb-3 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-[#29352c] [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[#29352c] [&_h3]:font-semibold [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-[#29352c]">
                <ReactMarkdown>
                  {aiInsights || "No insights available."}
                </ReactMarkdown>
              </div>
            }
          </div>

          {/* AI Recommendations */}
          <div className="min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-6">
            <div className="mb-4 flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0edf7] text-xl">
                💡
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold text-[#29352c]">
                  AI Recommendations
                </h2>

                <p className="text-xs text-[#929b92]">
                  Suggestions to improve your finances
                </p>
              </div>
            </div>

            {aiLoading ?
              <p className="text-sm text-[#929b92]">
                Generating recommendations...
              </p>
            : <div className="min-w-0 break-words text-sm leading-7 text-[#566258] [overflow-wrap:anywhere] [&_h1]:mb-3 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-[#29352c] [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-[#29352c] [&_h3]:font-semibold [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-[#29352c]">
                <ReactMarkdown>
                  {aiRecommendations || "No recommendations available."}
                </ReactMarkdown>
              </div>
            }
          </div>
        </section>

        {/* Monthly Overview and Spending Breakdown */}
        <section className="mt-6 grid min-w-0 grid-cols-1 gap-4 lg:mt-8 lg:gap-5 xl:grid-cols-3 [&>*]:min-w-0">
          {/* Monthly Overview */}
          <MonthlyOverview />

          {/* Spending Breakdown */}
          <SpendingBreakdown />
        </section>

        {/* Recent Transactions */}
        <section className="mt-6 min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white lg:mt-8">
          {/* Section Header */}
          <div className="flex min-w-0 items-center justify-between gap-3 border-b border-[#edf0eb] px-4 py-4 sm:px-6 sm:py-5">
            <div className="min-w-0">
              <h2 className="font-semibold text-[#29352c]">
                Recent Transactions
              </h2>

              <p className="mt-1 text-xs text-[#929b92]">
                Your latest financial activity
              </p>
            </div>

            <span className="shrink-0 text-xs font-semibold text-[#294b3a]">
              Latest activity
            </span>
          </div>

          {/* Transaction List */}
          {dashboardData === null ?
            <div className="flex min-h-52 items-center justify-center">
              <p className="text-sm text-[#929b92]">Loading transactions...</p>
            </div>
          : dashboardData.recentTransactions.length === 0 ?
            <div className="flex min-h-52 flex-col items-center justify-center px-5 py-8 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f2ed] text-2xl text-[#718074]">
                ⇄
              </div>

              <p className="text-sm font-semibold text-[#39463c]">
                No transactions yet
              </p>

              <p className="mt-1 text-xs text-[#929b92]">
                Your recent transactions will show up here.
              </p>
            </div>
          : <div className="divide-y divide-[#edf0eb]">
              {dashboardData.recentTransactions.map((transaction) => (
                <div
                  key={transaction._id}
                  className="flex min-w-0 items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-lg sm:h-10 sm:w-10 ${
                        transaction.type === "income" ?
                          "bg-[#eaf3ec] text-[#398052]"
                        : "bg-[#f9ece7] text-[#cf7654]"
                      }`}
                    >
                      {transaction.type === "income" ? "↙" : "↗"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#29352c]">
                        {transaction.title}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#929b92]">
                        {transaction.category.name} ·{" "}
                        {new Date(transaction.date).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  </div>

                  <p
                    className={`shrink-0 whitespace-nowrap text-xs font-bold sm:text-sm ${
                      transaction.type === "income" ?
                        "text-[#398052]"
                      : "text-[#cf7654]"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}₹
                    {transaction.amount.toLocaleString("en-IN")}
                  </p>
                </div>
              ))}
            </div>
          }
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
