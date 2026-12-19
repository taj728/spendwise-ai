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
    "w-full rounded-xl border border-[#e5eae3] bg-[#fafbf9] px-4 py-3 text-sm text-[#29352c] outline-none transition focus:border-[#294b3a]";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onGenerate();
      }}
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div>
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

      <div>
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

      <div className="flex items-end">
        <button
          type="submit"
          disabled={loading || !year || Number(year) < 2000}
          className="w-full rounded-xl bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>
    </form>
  );
}

export default MonthlyReport;
