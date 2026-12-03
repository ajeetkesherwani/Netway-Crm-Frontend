import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
} from "chart.js";
import { getMonthlyDashboardStatistics } from "../../../service/dashboardApi";
import DashboardSection from "./DashboardSection";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const staticPaymentAmounts = [
  1200000, 1250000, 1150000, 1300000, 1200000, 1150000,
  1400000, 1200000, 1100000, 1330000, 1180000, 100000,
];
const numberFormatter = new Intl.NumberFormat("en-IN");

const chartOptions = (valueFormat = numberFormatter.format) => ({
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (context) =>
          `${context.dataset.label}: ${valueFormat(Number(context.raw || 0))}`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: {
        precision: 0,
        callback: (value) => numberFormatter.format(Number(value)),
      },
    },
  },
});

const MonthlyBarCard = ({ title, metric, values, color, loading, error, format }) => (
  <div className="min-w-0 border border-gray-200 bg-white p-3">
    <h3 className="mb-2 text-sm font-semibold text-gray-800">{title}</h3>
    <div className="border border-gray-200 p-2">
      <p className="mb-1 text-center text-xs font-semibold text-gray-800">{metric}</p>
      <div className="h-52">
        {loading ? (
          <div className="flex h-full items-center justify-center text-sm text-gray-500">
            Loading...
          </div>
        ) : error ? (
          <div className="flex h-full items-center justify-center text-sm text-red-600">
            {error}
          </div>
        ) : (
          <Bar
            options={chartOptions(format)}
            data={{
              labels: months,
              datasets: [
                {
                  label: metric,
                  data: values,
                  backgroundColor: color,
                  borderRadius: 2,
                  maxBarThickness: 18,
                },
              ],
            }}
          />
        )}
      </div>
    </div>
  </div>
);

const MonthlyStatisticsCharts = () => {
  const [statistics, setStatistics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMonthlyDashboardStatistics()
      .then((response) => setStatistics(response.data))
      .catch((requestError) =>
        setError(requestError.message || "Failed to load monthly statistics")
      );
  }, []);

  const currentYear = statistics?.year || new Date().getFullYear();

  return (
    <DashboardSection title="">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <MonthlyBarCard
          title="Graph Of Client"
          metric={`Registered Members (${currentYear})`}
          values={statistics?.registrations || Array(12).fill(0)}
          color="#ed145b"
          loading={!statistics && !error}
          error={error}
        />
        <MonthlyBarCard
          title="Graph Of Invoice"
          metric={`Total Invoice (${currentYear})`}
          values={statistics?.invoices || Array(12).fill(0)}
          color="#9c27b0"
          loading={!statistics && !error}
          error={error}
        />
        <div>
          <MonthlyBarCard
            title="Graph Of Payment"
            metric="Total Payment (static sample)"
            values={staticPaymentAmounts}
            color="#176b24"
            format={(value) => `₹${numberFormatter.format(value)}`}
          />
          <p className="mt-1 text-xs text-gray-500">
            Static sample values; live payment totals are not connected yet.
          </p>
        </div>
      </div>
    </DashboardSection>
  );
};

export default MonthlyStatisticsCharts;
