import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { getMonthlyDashboardStatistics } from "../../../service/dashboardApi";
import DashboardSection from "./DashboardSection";

ChartJS.register(CategoryScale, LinearScale, BarElement, Legend, Tooltip);

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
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

const comparisonChartOptions = {
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    legend: { display: true, position: "right" },
    tooltip: {
      callbacks: {
        label: (context) =>
          `${context.dataset.label}: ₹${numberFormatter.format(
            Number(context.raw || 0)
          )}`,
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
        callback: (value) => `₹${numberFormatter.format(Number(value))}`,
      },
    },
  },
};

const complaintChartOptions = {
  maintainAspectRatio: false,
  responsive: true,
  plugins: {
    legend: { display: true, position: "right" },
    tooltip: {
      callbacks: {
        label: (context) =>
          `${context.dataset.label}: ${numberFormatter.format(
            Number(context.raw || 0)
          )}`,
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
};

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

  return (
    <DashboardSection title="">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <MonthlyBarCard
          title="Graph Of Client"
          metric="Registered Members"
          values={statistics?.registrations || Array(12).fill(0)}
          color="#ed145b"
          loading={!statistics && !error}
          error={error}
        />
        <MonthlyBarCard
          title="Graph Of Invoice"
          metric="Total Invoice"
          values={statistics?.invoices || Array(12).fill(0)}
          color="#9c27b0"
          loading={!statistics && !error}
          error={error}
        />
        <MonthlyBarCard
          title="Graph Of Payment"
          metric="Received Payment Amount"
          values={statistics?.paymentAmounts || Array(12).fill(0)}
          color="#176b24"
          loading={!statistics && !error}
          error={error}
          format={(value) => `₹${numberFormatter.format(value)}`}
        />
      </div>
      <div className="mt-4 border border-gray-200 bg-white p-3">
        <h3 className="mb-2 text-sm font-semibold text-gray-800">
          Graph Of Complaint
        </h3>
        <div className="border border-gray-200 p-2">
          <p className="mb-1 text-center text-xs font-semibold text-gray-800">
            Total Complaint / Closed Complaint
          </p>
          <div className="h-64">
            {!statistics && !error ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">
                Loading...
              </div>
            ) : error ? (
              <div className="flex h-full items-center justify-center text-sm text-red-600">
                {error}
              </div>
            ) : (
              <Bar
                options={complaintChartOptions}
                data={{
                  labels: months,
                  datasets: [
                    {
                      label: "Total Complaint",
                      data: statistics.ticketsCreated || Array(12).fill(0),
                      backgroundColor: "#03a9f4",
                      borderRadius: 2,
                      maxBarThickness: 24,
                    },
                    {
                      label: "Closed Complaint",
                      data: statistics.ticketsClosed || Array(12).fill(0),
                      backgroundColor: "#ed6b3f",
                      borderRadius: 2,
                      maxBarThickness: 24,
                    },
                  ],
                }}
              />
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 border border-gray-200 bg-white p-3">
        <h3 className="mb-2 text-sm font-semibold text-gray-800">
          Graph Of Invoice/Payment
        </h3>
        <div className="border border-gray-200 p-2">
          <p className="mb-1 text-center text-xs font-semibold text-gray-800">
            Invoice / Payment
          </p>
          <div className="h-64">
            {!statistics && !error ? (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">
                Loading...
              </div>
            ) : error ? (
              <div className="flex h-full items-center justify-center text-sm text-red-600">
                {error}
              </div>
            ) : (
              <Bar
                options={comparisonChartOptions}
                data={{
                  labels: months,
                  datasets: [
                    {
                      label: "Invoice",
                      data: statistics.invoiceAmounts || Array(12).fill(0),
                      backgroundColor: "#03a9f4",
                      borderRadius: 2,
                      maxBarThickness: 24,
                    },
                    {
                      label: "Payment",
                      data: statistics.paymentAmounts || Array(12).fill(0),
                      backgroundColor: "#ed6b3f",
                      borderRadius: 2,
                      maxBarThickness: 24,
                    },
                  ],
                }}
              />
            )}
          </div>
        </div>
      </div>
    </DashboardSection>
  );
};

export default MonthlyStatisticsCharts;
