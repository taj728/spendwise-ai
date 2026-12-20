interface MonthlyReportProps {
  month: string;
  year: string;
  onMonthChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onGenerate: () => void;
  loading: boolean;
}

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

function MonthlyReport({
  month,
  year,
  onMonthChange,
  onYearChange,
  onGenerate,
  loading,
}: MonthlyReportProps) {
  const inputClass =
    "w-full min-w-0 rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-3 py-3 text-sm text-[#29352c] outline-none transition focus:border-[#294b3a] sm:px-4";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
      className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <div className="min-w-0">
        <label
          htmlFor="report-month"
          className="mb-2 block text-sm font-semibold text-[#39463c]"
        >
          Select Month
        </label>

        <select
          id="report-month"
          value={month}
          onChange={(e) => onMonthChange(e.target.value)}
          className={inputClass}
        >
          {months.map((item, index) => (
            <option key={item} value={index + 1}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-0">
        <label
          htmlFor="report-year"
          className="mb-2 block text-sm font-semibold text-[#39463c]"
        >
          Select Year
        </label>

        <input
          id="report-year"
          type="number"
          min="2000"
          value={year}
          onChange={(e) => onYearChange(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="flex min-w-0 items-end sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          disabled={loading || !year || Number(year) < 2000}
          className="w-full cursor-pointer rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>
    </form>
  );
}

export default MonthlyReport;
