import { authorize, getAccessToken, getPhoneNumber, getUserInfo } from "zmp-sdk";
import { apiRequest } from "./apiClient";

/**
 * Luồng 1: Liên kết tài khoản Zalo
 * Mở đúng popup xin quyền hệ thống gốc của Zalo (scope.userInfo + scope.userPhonenumber),
 * lấy thông tin người dùng và đồng bộ với Backend.
 */
export async function linkZaloAccountFlow() {
  // 1. Bật đúng popup xin quyền hệ thống gốc của Zalo
  try {
    await authorize({
      scopes: ["scope.userInfo", "scope.userPhonenumber"],
    });
  } catch (err) {
    if (err?.code === -201 || err?.code === -1401) {
      throw new Error("ZALO_PERMISSION_DENIED");
    }
    throw new Error("ZALO_ENV_ONLY");
  }

  // 2. Lấy Access Token + Thông tin cơ bản + Token SĐT từ Zalo SDK
  let zaloAccessToken = "";
  let zaloProfile = null;
  let phoneToken = "";

  try {
    zaloAccessToken = await getAccessToken({});
  } catch {
    throw new Error("ZALO_ENV_ONLY");
  }

  try {
    const infoRes = await getUserInfo({ autoRequestPermission: false });
    zaloProfile = infoRes?.userInfo || null;
  } catch {
    zaloProfile = null;
  }

  try {
    const phoneRes = await getPhoneNumber({});
    phoneToken = phoneRes?.token || "";
  } catch {
    phoneToken = "";
  }

  // 3. Đồng bộ về Backend (nếu Backend hỗ trợ /api/auth/zalo-login)
  try {
    const data = await apiRequest("/api/auth/zalo-login", {
      method: "POST",
      body: {
        accessToken: zaloAccessToken,
        phoneToken: phoneToken || undefined,
        name: zaloProfile?.name,
        avatar: zaloProfile?.avatar,
      },
    });
    if (typeof data.token === "string" && data.token) {
      const me = await apiRequest("/api/auth/me", { token: data.token, auth: true });
      return { token: data.token, user: { ...me, name: me.name || zaloProfile?.name, avatar: zaloProfile?.avatar, zaloLinked: true } };
    }
  } catch {
    // Nếu Backend chưa bật endpoint zalo-login nhưng đã lấy được Zalo Profile thật -> lưu hồ sơ Zalo liên kết cục bộ
    if (zaloProfile?.name) {
      return {
        token: "",
        user: {
          name: zaloProfile.name,
          avatar: zaloProfile.avatar || "",
          zaloLinked: true,
        },
        profileOnly: true,
      };
    }
    throw new Error("ZALO_BACKEND_UNAVAILABLE");
  }

  throw new Error("ZALO_BACKEND_UNAVAILABLE");
}
