const API_URL = import.meta.env.VITE_API_URL;

const apiRequest = async (
  endpoint: string,
  method: string = "GET",
  body?: unknown,
) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Something went Wrong");
  }
  return data;
};

export default apiRequest;
