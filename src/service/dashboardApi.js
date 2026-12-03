// src/api/dashboardApi.js
import { getToken } from "../utils/auth";

const BASE_URL = import.meta.env.VITE_BASE_URL || "http://160.187.87.138:3435";

const getApiHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

// const apiHeaders = {
//   "Content-Type": "application/json",
//   Authorization: `Bearer ${getToken()}`,
// };

export const getUserList = async (type, filter, month, year) => {
  let url = `${BASE_URL}/dashboard/${type}/userList?filter=${filter}&year=${year}`;
  if (month) url += `&month=${month}`;
  const res = await fetch(url, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(
      data.message || `Failed to fetch ${type} user list for ${filter}`
    );
  return data;
};
export const getAllType = async () => {
  const res = await fetch(`${BASE_URL}/dashboard/allType/userList`, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.message || "Failed to fetch all type user list");
  return data;
};

// this is for the use list details
export const getUserListDetails = async (type, filter, month, year) => {
  let url = `${BASE_URL}/dashboard/${type}/userList/details?filter=${filter}&year=${year}`;
  if (month) url += `&month=${month}`;
  const res = await fetch(url, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok)
    throw new Error(
      data.message || `Failed to fetch ${type} user list for ${filter}`
    );
  return data;
};


export const getDashboardSummary = async () => {
  const res = await fetch(`${BASE_URL}/common/count/summary`, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch dashboard summary");
  }
  return data;
};

export const getRenewalCalendar = async () => {
  const res = await fetch(`${BASE_URL}/dashboard/renewal-calendar`, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch renewal calendar");
  }
  return data;
};

export const getMonthlyDashboardStatistics = async () => {
  const res = await fetch(`${BASE_URL}/dashboard/monthly-statistics`, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch monthly dashboard statistics");
  }
  return data;
};

export const getPaymentOverview = async () => {
  const res = await fetch(`${BASE_URL}/dashboard/payment-overview`, {
    method: "GET",
    headers: getApiHeader(),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch payment overview");
  }
  return data;
};

export const getRenewalCalendarUsers = async (date, type) => {
  const params = new URLSearchParams({ date, type });
  const res = await fetch(
    `${BASE_URL}/dashboard/renewal-calendar/users?${params.toString()}`,
    {
      method: "GET",
      headers: getApiHeader(),
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch renewal calendar users");
  }
  return data;
};
