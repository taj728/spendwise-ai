
import { useEffect, useState } from "react";

import {
  PieChart,
  Pie,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import apiRequest from "../services/api";

import type {
  CategoryAnalyticsI,
  CategoryAnalyticsResponseI,
} from "../types/dashboard";

const COLORS = [
  "#294b3a",
  "#398052",
  "#e58a63",
  "#d9a441",
  "#7186a5",
  "#9278ad",
  "#c56f79",
];

function SpendingBreakdown() {
  const [categoryData, setCategoryData] = useState<CategoryAnalyticsI[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchCategoryAnalytics() {
      try {
        const data = (await apiRequest(
          "/dashboard/analytics/category",
        )) as CategoryAnalyticsResponseI;

        setCategoryData(data.categoryAnalytics);
      } catch (err) {
        if (err instanceof Error) {
          console.error(err.message);
        } else {
          console.error("Something went wrong");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchCategoryAnalytics();
  }, []);

  // Assign a different color to each category
  const chartData = categoryData.map((item, index) => ({
    ...item,
    fill: COLORS[index % COLORS.length],
  }));

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-6">
      {/* Heading */}
      <div className="mb-5">
        <h2 className="font-semibold text-[#29352c]">
          Spending Breakdown
        </h2>

        <p className="mt-1 text-xs text-[#929b92]">
          Expenses by category
        </p>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex h-[280px] items-center justify-center">
          <p className="text-sm text-[#929b92]">
            Loading spending data...
          </p>
        </div>
      ) : chartData.length === 0 ? (
        /* Empty State */
        <div className="flex h-[280px] flex-col items-center justify-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f9ece7] text-2xl text-[#cf7654]">
            ◉
          </div>

          <p className="text-sm font-semibold text-[#39463c]">
            No spending data yet
          </p>

          <p className="mt-1 max-w-xs text-xs leading-5 text-[#929b92]">
            Your category-wise spending will appear here.
          </p>
        </div>
      ) : (
        /* Responsive Pie Chart */
        <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <PieChart
              margin={{
                top: 5,
                right: 5,
                bottom: 5,
                left: 5,
              }}
            >
              <Pie
                data={chartData}
                dataKey="totalExpenses"
                nameKey="categoryName"
                cx="50%"
                cy="43%"
                outerRadius="65%"
                innerRadius="40%"
                paddingAngle={3}
                stroke="none"
              />

              <Tooltip
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
                  "Expenses",
                ]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e9ede7",
                  fontSize: "12px",
                  maxWidth: "200px",
                }}
              />

              <Legend
                verticalAlign="bottom"
                align="center"
                layout="horizontal"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: "11px",
                  paddingTop: "8px",
                  width: "100%",
                  lineHeight: "24px",
                  whiteSpace: "normal",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default SpendingBreakdown;
