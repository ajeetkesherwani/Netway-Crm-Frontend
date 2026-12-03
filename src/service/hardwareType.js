const BASE_URL = import.meta.env.VITE_BASE_URL;

const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

async function parseResponse(response, fallbackMessage) {
  const text = await response.text();
  let data;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      if (!response.ok) throw new Error(text || fallbackMessage);
      throw new Error("The hardware type response was not valid JSON");
    }
  }

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.error ||
        fallbackMessage ||
        `Request failed with status ${response.status}`
    );
  }

  return data;
}

const getEndpoint = (path = "") =>
  `${BASE_URL.replace(/\/$/, "")}/hardwareType${path}`;

export async function getHardwareTypeList({ name = "", page = 1, limit = 10 } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (name.trim()) params.set("name", name.trim());

  const response = await fetch(`${getEndpoint("/list")}?${params.toString()}`, {
    method: "GET",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to fetch hardware types");
}

export async function getHardwareTypeById(id) {
  const response = await fetch(getEndpoint(`/list/${encodeURIComponent(id)}`), {
    method: "GET",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to fetch hardware type");
}

export async function createHardwareType(payload) {
  const response = await fetch(getEndpoint("/create"), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to create hardware type");
}

export async function updateHardwareType(id, payload) {
  const response = await fetch(getEndpoint(`/update/${encodeURIComponent(id)}`), {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(response, "Failed to update hardware type");
}

export async function deleteHardwareType(id) {
  const response = await fetch(getEndpoint(`/delete/${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: getHeaders(),
  });
  return parseResponse(response, "Failed to delete hardware type");
}
