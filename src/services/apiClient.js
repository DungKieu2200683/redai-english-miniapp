export const API_BASE = "https://redai-english-api.vercel.app";

export async function apiRequest(path, { method = "GET", token, body, auth = false } = {}) {
  if (auth && !token) throw new Error("AUTH_REQUIRED");
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(method === "GET" ? "NETWORK" : "UNCERTAIN");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) throw new Error("UNAUTHORIZED");
    if (response.status === 403) throw new Error("FORBIDDEN");
    if (response.status === 429) throw new Error("RATE");
    throw new Error("SERVER");
  }
  if (!data) throw new Error(method === "GET" ? "INVALID" : "UNCERTAIN");
  return data;
}

export function friendlyError(err) {
  switch (err?.message) {
    case "NETWORK":
      return "Chưa kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.";
    case "UNCERTAIN":
      return "Chưa xác nhận được kết quả lưu. Vui lòng kiểm tra lại trước khi thử tiếp.";
    case "UNAUTHORIZED":
      return "Thông tin đăng nhập chưa đúng hoặc phiên đã hết hạn.";
    case "FORBIDDEN":
      return "Bạn không có quyền thực hiện thao tác này.";
    case "RATE":
      return "Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.";
    case "AUTH_REQUIRED":
      return "Vui lòng đăng nhập để đồng bộ lộ trình và tiến độ học.";
    default:
      return "Chưa thể tải dữ liệu lúc này. Vui lòng thử lại sau.";
  }
}

export function createUuidHex() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}
