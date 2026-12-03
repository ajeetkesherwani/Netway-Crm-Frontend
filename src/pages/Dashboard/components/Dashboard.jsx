import React, { useState, useEffect } from 'react';
import Card from './Cards';
import DashboardDetails from './DashboardDetails';
import { getUserList, getAllType, getPaymentOverview } from '../../../service/dashboardApi';
import { useNavigate } from 'react-router';
import { usePermission } from "../../../context/PermissionContext";
import { getDashboardSummary } from "../../../service/dashboardApi";
import DashboardSection from "./DashboardSection";
import MiniCard from "./MiniCard";
import RenewalCalendar from "./RenewalCalendar";
import MonthlyStatisticsCharts from "./MonthlyStatisticsCharts";

import {
  FaClock,
  FaTasks,
  FaCheckCircle,
  FaTimesCircle,
  FaFileAlt,
  FaBan,
  FaWifi,
  FaMoneyBillWave,
} from "react-icons/fa";
const typeMap = {
  'Registration *': 'register',
  'Renewal': 'renewal',
  'Active': 'active',
  'Inactive': 'Inactive',
  'Case *': 'case',
  'Upcoming Renewal *': 'upcoming-renewal',
};
const userActivityPeriods = [
  { key: "yesterday", label: "Yesterday" },
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "previousMonth", label: "Previous Month" },
  { key: "year", label: "This Year" },
  { key: "total", label: "Total" },
];
const userActivityRows = [
  { key: "registered", label: "New Users" },
  { key: "expired", label: "Expired Users" },
  { key: "inactive", label: "Inactive Users" },
];
const financialActivityRows = [
  { key: "invoiceCount", label: "Invoice" },
  { key: "invoiceAmount", label: "Invoice Amount", currency: true },
  { key: "paymentAmount", label: "Payment", currency: true },
];
const formatCurrency = (value) =>
  `${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
const Dashboard = () => {
  const { permissions, loading } = usePermission();
  const hasTruePermission = (group) =>
    group && Object.values(group).some((v) => v === true);
  const [data, setData] = useState({
    registration: { big: 0, today: 0, week: 0, month: 0 },
    renewal: { big: 0, today: 0, week: 0, month: 0 },
    active: { big: 0, today: 0, week: 0, month: 0 },
    inactive: { big: 0, today: 0, week: 0, month: 0 },
    case: { big: 0, today: 0, week: 0, month: 0 },
    upcomingRenewal: { big: 0, today: 0, week: 0, month: 0 },
    onlineUser: 0,
  });
  const navigate = useNavigate();
  console.log(data, " this is the dashboard data");
  const [selectedType, setSelectedType] = useState(null);

  const [summary, setSummary] = useState({
    tickets: {},
    caf: {},
    serviceOpted: {},
    ekyc: {},
    userActivity: {},
  });
  const [paymentOverview, setPaymentOverview] = useState({
    collection: { count: 0, amount: 0 },
    handover: { count: 0, amount: 0 },
  });

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await getDashboardSummary();
        setSummary(res.data || {});
      } catch (err) {
        console.error("Dashboard summary error", err);
      }
    };

    fetchSummary();
  }, []);

  useEffect(() => {
    const fetchPaymentOverview = async () => {
      try {
        const res = await getPaymentOverview();
        setPaymentOverview(res.data || {});
      } catch (err) {
        console.error("Dashboard payment overview error", err);
      }
    };

    fetchPaymentOverview();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentDate = new Date();
        const currentDay = currentDate.getDate();
        const currentMonth = currentDate.getMonth() + 1; // Months are 0-indexed
        const currentYear = currentDate.getFullYear();
        const currentWeek = Math.ceil(currentDay / 7);

        const fetchForType = async (type) => {
          try {
            // Single API call for the type, assuming it returns all periods in one response
            const res = await getUserList(type, currentMonth, currentYear);
            console.log(res, `${type} response`);
            const data = res.data || {};
            return {
              today: data.todayUsers || data.todayRenewals || data.todayExpiring || 0,
              week: data.weekUsers || data.weekRenewals || data.weekExpiring || 0,
              month: data.monthUsers || data.monthRenewals || data.monthExpiring || 0,
              big: data.totalUsers || data.totalRenewalUsers || data.totalExpiringUsers || 0,
            };
          } catch (err) {
            console.error(`Error fetching ${type}:`, err);
            return { today: 0, week: 0, month: 0, big: 0 };
          }
        };
        const registration = await fetchForType('register');
        const renewal = await fetchForType('renewal');
        const active = await fetchForType('active');
        const inactive = await fetchForType('Inactive');
        // For 'case' and 'upcomingRenewal', assuming they use a different endpoint or the same with type
        const caseRes = await fetchForType('case');
        const upcomingRenewalRes = await fetchForType('upcomig-renewal');
        const allTypeRes = await getAllType();
        const allType = allTypeRes.data || {};
        console.log(registration, renewal, active, inactive, caseRes, upcomingRenewalRes, allType, 'fetched data');
        setData({
          registration: { ...registration, big: registration.big },
          renewal: { ...renewal, big: renewal.big },
          active: { ...active, big: allType.active || active.big },
          inactive: { ...inactive, big: allType.Inactive || inactive.big },
          case: { ...caseRes, big: allType.case || caseRes.big },
          upcomingRenewal: { ...upcomingRenewalRes, big: upcomingRenewalRes.big },
          // onlineUser: 5254,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchData();
  }, []);

  // const handleViewDetails = (title) => setSelectedType(title);
  const handleViewDetails = (title) => navigate("/dashboard/details", { state: { type: typeMap[title], title: typeMap[title] } });
  const handleResellerWise = (title) => navigate("/reseller-wise-list/" + title);
  const handleUserActivityCountClick = (type, period) => {
    const params = new URLSearchParams({
      dashboardActivity: type,
      dashboardPeriod: period,
    });
    if (type === "inactive") params.set("status", "Inactive");
    if (type === "suspended") params.set("status", "Suspend");
    navigate(`/user/list?${params.toString()}`);
  };

  if (selectedType) {
    return (
      <DashboardDetails
        apiType={typeMap[selectedType]}
        title={selectedType}
        onBack={() => setSelectedType(null)}
      />
    );
  }
  return (
    <div className="p-4">
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          title="Registration *"
          big={data.registration.big}
          today={data.registration.today}
          week={data.registration.week}
          month={data.registration.month}
          color="blue"
          onViewDetails={() => handleViewDetails('Registration *')}
          onResellerWise={() => handleResellerWise('register')}
          viewPermission={permissions.dashboard?.RegistrationViewDetail}
          resellerWisePermission={permissions.dashboard?.RegistrationResellerWise}
        />

        <Card
          title="Renewal"
          big={data.renewal.big}
          today={data.renewal.today}
          week={data.renewal.week}
          month={data.renewal.month}
          color="yellow"
          onViewDetails={() => handleViewDetails('Renewal *')}
          onResellerWise={() => handleResellerWise('renewal')}
          viewPermission={permissions.dashboard?.RenewalViewDetail}
          resellerWisePermission={permissions.dashboard?.RenewalResellerWise}
        />

        <Card
          title="Active"
          big={data.active.big}
          today={data.active.today}
          week={data.active.week}
          month={data.active.month}
          color="green"
          onViewDetails={() => handleViewDetails('Active*')}
          onResellerWise={() => handleResellerWise('active')}
          viewPermission={permissions.dashboard?.ActiveViewDetail}
          resellerWisePermission={permissions.dashboard?.ActiveResellerWise}
        />

        <Card
          title="Inactive"
          big={data.inactive.big}
          today={data.inactive.today}
          week={data.inactive.week}
          month={data.inactive.month}
          color="gray"
          onViewDetails={() => handleViewDetails('Inactive *')}
          onResellerWise={() => handleResellerWise('inActive')}
          viewPermission={permissions.dashboard?.InactiveViewDetail}
          resellerWisePermission={permissions.dashboard?.InactiveResellerWise}
        />
        <Card
          title="Upcoming Renewal *"
          big={data.upcomingRenewal.big}
          today={data.upcomingRenewal.today}
          week={data.upcomingRenewal.week}
          month={data.upcomingRenewal.month}
          color="blue"
          onViewDetails={() => handleViewDetails('Upcoming Renewal *')}
          onResellerWise={() => handleResellerWise('upcomingRenewal')}
          viewPermission={permissions.dashboard?.UpComRenewalViewDetail}
          resellerWisePermission={permissions.dashboard?.UpComRenewalResellerWise}
        />
      </div> */}

      <DashboardSection title="Complaint Status">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <MiniCard title="Open"
            value={summary.tickets?.Open}
            icon={<FaClock />}
            color="red"
            onCountClick={() => navigate("/ticket/all?status=Open")}
          />

          <MiniCard
            title="Assigned"
            value={summary.tickets?.Assigned}
            icon={<FaTasks />}
            color="orange"
            onCountClick={() => navigate("/ticket/all?status=Assigned")}
          />

          <MiniCard
            title="Fixed"
            value={summary.tickets?.Fixed}
            icon={<FaCheckCircle />}
            color="green"
            onCountClick={() => navigate("/ticket/approval")}
          />

          <MiniCard
            title="Closed"
            value={summary.tickets?.Closed}
            icon={<FaTimesCircle />}
            color="teal"
            onCountClick={() => navigate("/ticket/close")}
          />

          <MiniCard
            title="Total"
            value={summary.tickets?.total}
            icon={<FaFileAlt />}
            color="blue"
            onCountClick={() => navigate("/ticket/all")}
          />

        </div>
      </DashboardSection>

      <DashboardSection title="CAF Form">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MiniCard
            title="CAF Uploaded"
            value={summary.caf?.uploaded}
            icon={<FaCheckCircle />}
            color="green"
            onCountClick={() => navigate("/user/list?cafUploaded=yes")}
          />
          <MiniCard
            title="CAF Not Uploaded"
            value={summary.caf?.notUploaded}
            icon={<FaBan />}
            color="red"
            onCountClick={() => navigate("/user/list?cafUploaded=no")}
          />
        </div>
      </DashboardSection>

      <DashboardSection title="Payments">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="relative overflow-hidden rounded-lg bg-blue-600 p-4 text-white shadow-md">
            <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-white/20" />
            <div className="relative flex items-start gap-3">
              <FaMoneyBillWave className="mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">
                  Payment to be collected
                </p>
                <p className="mt-3 text-2xl font-bold">
                  ₹{Number(paymentOverview.collection?.amount || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                {/* <p className="mt-1 text-xs text-white/90">
                  {Number(paymentOverview.collection?.count || 0).toLocaleString("en-IN")} users with outstanding balances
                </p> */}
              </div>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-lg bg-orange-500 p-4 text-white shadow-md">
            <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full bg-white/20" />
            <div className="relative flex items-start gap-3">
              <FaMoneyBillWave className="mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide">
                  Payment to be handed over
                </p>
                <p className="mt-3 text-2xl font-bold">
                  ₹{Number(paymentOverview.handover?.amount || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                {/* <p className="mt-1 text-xs text-white/90">
                  {Number(paymentOverview.handover?.count || 0).toLocaleString("en-IN")} pending payments awaiting confirmation
                </p> */}
              </div>
            </div>
          </div>
        </div>
      </DashboardSection>

      <DashboardSection title="Service">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <MiniCard
            title="Intercom"
            value={summary.serviceOpted?.intercom}
            icon={<FaWifi />}
            color="blue"
            onCountClick={() => navigate("/user/list?serviceOpted=intercom")}
          />
          <MiniCard
            title="Broadband"
            value={
              (summary.serviceOpted?.broadband ?? 0) +
              (summary.serviceOpted?.broadBand ?? 0)
            }
            icon={<FaWifi />}
            color="green"
            onCountClick={() => navigate("/user/list?serviceOpted=broadband")}
          />
          <MiniCard
            title="Corporate"
            value={summary.serviceOpted?.corporate}
            icon={<FaWifi />}
            color="gray"
            onCountClick={() => navigate("/user/list?serviceOpted=corporate")}
          />
        </div>
      </DashboardSection>

      <DashboardSection title="eKYC Status">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <MiniCard
            title="eKYC Completed"
            value={summary.ekyc?.yes}
            icon={<FaCheckCircle />}
            color="green"
            onCountClick={() => navigate("/user/list?ekyc=yes")}
          />

          <MiniCard
            title="eKYC Pending"
            value={summary.ekyc?.no}
            icon={<FaBan />}
            color="red"
            onCountClick={() => navigate("/user/list?ekyc=no")}
          />
        </div>
      </DashboardSection>

      <RenewalCalendar />

      <DashboardSection title="Total Records">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="border border-gray-300 bg-[#ed145b] px-2 py-2 text-left text-white" />
                {userActivityPeriods.map((period) => (
                  <th
                    key={period.key}
                    className="border border-gray-300 bg-[#ed145b] px-2 py-2 text-center font-semibold text-white"
                  >
                    {period.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {userActivityRows.map((row, rowIndex) => (
                <tr key={row.key}>
                  <th className="border border-gray-300 bg-[#ed145b] px-2 py-2 text-left font-semibold text-white">
                    {row.label}
                  </th>
                  {userActivityPeriods.map((period) => (
                    <td
                      key={period.key}
                      className={`border border-gray-300 px-2 py-2 text-center ${
                        rowIndex % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          handleUserActivityCountClick(row.key, period.key)
                        }
                        className="font-medium text-blue-700 hover:text-blue-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                      >
                        {summary.userActivity?.[row.key]?.[period.key] ?? 0}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
              {financialActivityRows.map((row, rowIndex) => (
                <tr key={row.key}>
                  <th className="border border-gray-300 bg-[#ed145b] px-2 py-2 text-left font-semibold text-white">
                    {row.label}
                  </th>
                  {userActivityPeriods.map((period) => {
                    const value =
                      summary.financialActivity?.[row.key]?.[period.key] || 0;
                    return (
                      <td
                        key={period.key}
                        className={`border border-gray-300 px-2 py-2 text-center ${
                          (userActivityRows.length + rowIndex) % 2 === 0
                            ? "bg-white"
                            : "bg-gray-50"
                        }`}
                      >
                        {row.currency
                          ? formatCurrency(value)
                          : Number(value).toLocaleString("en-IN")}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DashboardSection>

      <MonthlyStatisticsCharts />

    </div>
  );
};

export default Dashboard;
