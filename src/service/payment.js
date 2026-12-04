const BASE_URL = import.meta.env.VITE_BASE_URL;
const getToken = () => localStorage.getItem("token");

// ✅ Fetch completed payments
export const getCompletePayments = async () => {
    const res = await fetch(`${BASE_URL}/payment/completePayments`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch payments");
    return data;
};

// ✅ Pending payments
export const getPendingPayments = async () => {
    const res = await fetch(`${BASE_URL}/payment/pendingPayments`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
        },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch pending payments");
    return data;
};

export const getPaymentCollection = async ({
  page = 1,
  limit = 20,
  search = "",
  filters = "",
} = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (search.trim()) params.set("search", search.trim());
  new URLSearchParams(filters.toString()).forEach((value, key) => {
    if (value.trim() && key !== "page" && key !== "limit" && key !== "search") {
      params.set(key, value);
    }
  });

  const res = await fetch(`${BASE_URL}/payment/collection?${params.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });
  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error(data.message || "Failed to fetch payment collection");
  }
  return data;
};


export const getFilteredPayments = async (queryString = "") => {
  const res = await fetch(
    `${BASE_URL}/payment/filter/payments${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch payments");
  }

  // Backend returns { data: [...], total: number }
  return {
    data: data.data || [],
    total: data.total || 0,
    summary: data.summary || { count: data.total || 0, amount: 0 },
  };
};

export const getGatewayFailedPayments = async (queryString = "") => {
  const res = await fetch(
    `${BASE_URL}/payment/failedPayments${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    }
  );
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch failed payments");
  return {
    data: data.data || [],
    total: data.total || 0,
    summary: data.summary || { count: data.total || 0, amount: 0 },
  };
};

export const getUnconfirmedGatewayPayments = async (queryString = "") => {
  const res = await fetch(
    `${BASE_URL}/payment/unconfirmedPayments${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch unconfirmed payments");
  }
  return {
    data: data.data || [],
    total: data.total || 0,
    summary: data.summary || { count: data.total || 0, amount: 0 },
  };
};

export const updateFailedGatewayPayment = async (paymentId, action, recordType) => {
  const res = await fetch(`${BASE_URL}/payment/${paymentId}/failed-action`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify({ action, recordType }),
  });
  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error(data.message || "Failed to update failed payment");
  }
  return data;
};

export const receivePayment = async (paymentId, payload) => {
  const res = await fetch(`${BASE_URL}/payment/${paymentId}/receive`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error(data.message || "Failed to confirm payment");
  }
  return data;
};

export const updatePendingPayment = async (paymentId, payload) => {
  const res = await fetch(`${BASE_URL}/payment/${paymentId}/pending`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error(data.message || "Failed to update pending payment");
  }
  return data;
};

export const deletePayment = async (paymentId, recordType = "Payment") => {
  const source = recordType === "PlanPayment" ? "?source=PlanPayment" : "";
  const res = await fetch(`${BASE_URL}/payment/${paymentId}${source}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
  });

  const data = await res.json();
  if (!res.ok || data.status === false) {
    throw new Error(data.message || data.error || "Failed to delete payment");
  }
  return data;
};

export const getPaymentReceiptDetails = async (userId, receiptId) => {
  try {
    const res = await fetch(
      `${BASE_URL}/user/receipt/${userId}/${receiptId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Failed to fetch receipt details");
    }

    return data;
  } catch (error) {
    throw error;
  }
};