import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { createRoom } from "../../../api/room";

import ProfileSummary from "./ProfileSummary";
import HomeNavigation from "./HomeNavigation";

import { useUnreadCount } from "../../notification/hooks/useUnreadCount";

import type { User } from "../types/user";

import LogoutButton from "../../../components/common/LogoutButton";

interface SidebarProps {
  user: User | null;
  loading?: boolean;
}

export default function Sidebar({ user, loading = false }: SidebarProps) {
  const [creatingRoom, setCreatingRoom] = useState(false);
  const navigate = useNavigate();

  const unreadCount = useUnreadCount();

  const handleCreateDiary = async () => {
    if (creatingRoom) return;

    try {
      setCreatingRoom(true);

      const { roomId } = await createRoom();

      navigate(`/room/${roomId}`);
    } catch (error) {
      console.error("Room 생성 실패:", error);

      alert(
        error instanceof Error ? error.message : "그림일기를 만들 수 없습니다.",
      );
    } finally {
      setCreatingRoom(false);
    }
  };

  return (
    <aside className="home-sidebar">
      <ProfileSummary
        user={user}
        loading={loading}
        unreadCount={unreadCount}
        onNotificationClick={() => navigate("/notifications")}
      />

      <div className="sidebar-navigation">
        <HomeNavigation />
      </div>

      <button
        type="button"
        className="create-diary-button"
        onClick={handleCreateDiary}
        disabled={creatingRoom}
      >
        <span>✦</span>
        {creatingRoom ? "생성 중..." : "그림일기 쓰기"}
      </button>

      {!loading && user && (
        <div className="sidebar-logout">
          <LogoutButton />
        </div>
      )}
    </aside>
  );
}
