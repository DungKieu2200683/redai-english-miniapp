import { getAccessToken, getUserInfo } from "zmp-sdk";
import { apiRequest } from "./apiClient";

export async function loginWithZaloFlow() {
  let zaloAccessToken = "";
  let zaloProfile = null;

  try {
    zaloAccessToken = await getAccessToken({});
  } catch {
    throw new Error("ZALO_ENV_ONLY");
  }

  if (!zaloAccessToken) {
    throw new Error("ZALO_ENV_ONLY");
  }

  try {
    const infoRes = await getUserInfo({ autoRequestPermission: true });
    zaloProfile = infoRes?.userInfo || null;
  } catch {
    zaloProfile = null;
  }

  const data = await apiRequest("/api/auth/zalo-login", {
    method: "POST",
    body: {
      accessToken: zaloAccessToken,
      name: zaloProfile?.name,
      avatar: zaloProfile?.avatar,
    },
  });

  if (typeof data.token !== "string" || !data.token) {
    throw new Error("ZALO_BACKEND_UNAVAILABLE");
  }

  const me = await apiRequest("/api/auth/me", { token: data.token, auth: true });
  return { token: data.token, user: me };
}
