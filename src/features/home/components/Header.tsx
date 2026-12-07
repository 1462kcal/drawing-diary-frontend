import { Search } from "lucide-react";

import { logout as logoutApi } from "../../auth/services/authService";
import { useAuthStore } from "../../auth/store/authStore";

export default function Header() {
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearAuth = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    if (!window.confirm("로그아웃 하시겠어요?")) return;

    try {
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch (error) {
      console.error("로그아웃 API 요청 실패:", error);
    } finally {
      // 성공 여부와 관계없이 로컬 상태 초기화 → ProtectedRoute가 /login으로 보냄
      clearAuth();
    }
  };

  return (
    <header className="home-header">
      <div className="home-header-title">drawing diary.</div>

      <div className="home-header-actions">
        <div className="home-search">
          <Search size={13} aria-hidden="true" />

          <input type="text" placeholder="일기 검색" aria-label="일기 검색" />
        </div>
      </div>

      <div className="home-window-controls">
        <span className="window-minimize">-</span>
        <span className="window-maximize">□</span>

        <button
          type="button"
          className="window-close"
          aria-label="로그아웃"
          onClick={handleLogout}
        >
          ×
        </button>
      </div>
    </header>
  );
}
