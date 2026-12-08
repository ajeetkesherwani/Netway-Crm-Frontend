const BASE_URL = import.meta.env.VITE_BASE_URL;

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}/package/billing-types${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Billing type request failed");
  }
  return data;
};

export const getBillingTypes = () => request("");

export const createBillingType = (billingType) =>
  request("", {
    method: "POST",
    body: JSON.stringify(billingType),
  });

export const updateBillingType = (id, billingType) =>
  request(`/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(billingType),
  });

export const deleteBillingType = (id) =>
  request(`/${encodeURIComponent(id)}`, { method: "DELETE" });
