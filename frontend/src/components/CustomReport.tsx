interface CustomReportProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onGenerate: () => void;
  loading: boolean;
}

function CustomReport({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onGenerate,
  loading,
}: CustomReportProps) {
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
          htmlFor="report-start-date"
          className="mb-2 block text-sm font-semibold text-[#39463c]"
        >
          Start Date
        </label>

        <input
          id="report-start-date"
          type="date"
          value={startDate}
          max={endDate || undefined}
          onChange={(e) => onStartDateChange(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="min-w-0">
        <label
          htmlFor="report-end-date"
          className="mb-2 block text-sm font-semibold text-[#39463c]"
        >
          End Date
        </label>

        <input
          id="report-end-date"
          type="date"
          value={endDate}
          min={startDate || undefined}
          onChange={(e) => onEndDateChange(e.target.value)}
          className={inputClass}
          required
        />
      </div>

      <div className="flex min-w-0 items-end sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          disabled={loading || !startDate || !endDate || startDate > endDate}
          className="w-full rounded-xl cursor-pointer bg-[#294b3a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203c2e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate Report"}
        </button>
      </div>
    </form>
  );
}

export default CustomReport;
