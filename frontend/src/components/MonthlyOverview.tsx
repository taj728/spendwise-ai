import { useEffect, useState } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import apiRequest from "../services/api";

import type {
  MonthlyAnalyticsI,
  MonthlyAnalyticsResponseI,
} from "../types/dashboard";

const MONTHS = [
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

function MonthlyOverview() {
  const [monthlyData, setMonthlyData] = useState<MonthlyAnalyticsI[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch monthly analytics when the component loads
  useEffect(() => {
    async function fetchMonthlyAnalytics() {
      try {
        setLoading(true);
        setError(null);

        const data = (await apiRequest(
          "/dashboard/analytics/monthly",
        )) as MonthlyAnalyticsResponseI;

        setMonthlyData(data.monthlyAnalytics);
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

    fetchMonthlyAnalytics();
  }, []);

  // Sort data chronologically and create month labels
  const chartData = [...monthlyData]
    .sort(
      (a, b) =>
        a.year - b.year || MONTHS.indexOf(a.month) - MONTHS.indexOf(b.month),
    )
    .map((item) => ({
      ...item,
      monthLabel: `${item.month.slice(0, 3)} ${item.year}`,
    }));

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#e9ede7] bg-white p-4 sm:p-6 xl:col-span-2">
      {/* Heading */}
      <div className="mb-5">
        <h2 className="font-semibold text-[#29352c]">Monthly Overview</h2>

        <p className="mt-1 text-xs text-[#929b92]">
          Your income and expenses over time
        </p>
      </div>

      {/* Loading State */}
      {loading ?
        <div className="flex h-[280px] items-center justify-center">
          <p className="text-sm text-[#929b92]">Loading analytics...</p>
        </div>
      : error ?
        /* Error State */
        <div className="flex h-[280px] items-center justify-center text-center">
          <p className="break-words text-sm text-red-500">{error}</p>
        </div>
      : chartData.length === 0 ?
        /* Empty State */
        <div className="flex h-[280px] flex-col items-center justify-center text-center">
          <p className="text-sm font-semibold text-[#39463c]">
            No monthly data available
          </p>

          <p className="mt-1 text-xs text-[#929b92]">
            Add transactions to see your monthly analytics.
          </p>
        </div>
      : /* Responsive Chart */
        <div className="h-[280px] w-full min-w-0 sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={chartData}
              margin={{
                top: 10,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#edf0eb"
              />

              <XAxis
                dataKey="monthLabel"
                tick={{ fill: "#89938b", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickMargin={8}
                interval="preserveStartEnd"
              />

              <YAxis
                tick={{ fill: "#89938b", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={55}
                tickFormatter={(value: number) =>
                  `₹${value.toLocaleString("en-IN")}`
                }
              />

              <Tooltip
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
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
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: "11px",
                  paddingTop: "12px",
                }}
              />

              <Bar
                dataKey="income"
                name="Income"
                fill="#398052"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#cf7654"
                radius={[5, 5, 0, 0]}
                maxBarSize={35}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    </div>
  );
}

export default MonthlyOverview;
