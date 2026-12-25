const API_ENDPOINT = process.env.API_ENDPOINT;
export type methods = "GET" | "POST" | "PUT" | "DELETE";

export type FetchHandlerProps<T> = {
  endpoint: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: T;
  token?: string;
  params?: Record<string, string | number | boolean | null | undefined>;
};
export const fetchHandler = async <T>({
  endpoint,
  method = "GET",
  data,
  token,
  params,
  revalidate = 60,
}: FetchHandlerProps<T> & { revalidate?: number }) => {

  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== null && value !== undefined) query.set(key, String(value));
  });
  const queryString = query.toString();
  const url = queryString
    ? `${API_ENDPOINT}${endpoint}${endpoint.includes("?") ? "&" : "?"}${queryString}`
    : `${API_ENDPOINT}${endpoint}`;

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: data ? JSON.stringify(data) : undefined,
     // Next.js caching
     next: { revalidate }, // 🔥 cache for X seconds
    
  });

  if (!res.ok) {
    const error = await res.json();
    return error;
  }

  return res.json();
};
