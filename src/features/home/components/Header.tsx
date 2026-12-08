import { Bell, Search } from "lucide-react";
import { Link } from "react-router-dom";

interface HeaderProps {
  unreadCount?: number;
}

// 상단 바: 모바일에서는 로고 + 알림, 데스크톱에서는 검색 중심
export default function Header({ unreadCount = 0 }: HeaderProps) {
  return (
    <header className="home-header">
      <Link to="/" className="home-header-brand">
        drawing diary
      </Link>

      <div className="home-search">
        <Search size={16} aria-hidden="true" />
        <input type="search" placeholder="일기 검색" aria-label="일기 검색" />
      </div>

      <Link
        to="/notifications"
        className="icon-btn home-header-bell"
        aria-label={
          unreadCount > 0 ? `알림 (읽지 않음 ${unreadCount})` : "알림"
        }
      >
        <Bell size={20} aria-hidden="true" />
        {unreadCount > 0 && <span className="notification-dot" />}
      </Link>
    </header>
  );
}
