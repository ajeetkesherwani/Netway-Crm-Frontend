const BASE_URL = import.meta.env.VITE_BASE_URL;

export const getUserLedger = async (userId) => {
  const res = await fetch(`${BASE_URL}/user/ledger/${userId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
  const data = await res.json();
  if (!res.ok || data.status !== true) {
    throw new Error(data.message || "Failed to fetch customer ledger");
  }
  return data.data;
};
