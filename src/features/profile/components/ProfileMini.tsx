import type { ProfileUser } from "../types/profile";

interface ProfileMiniProps {
  user: ProfileUser;
  isMe: boolean;

  followBusy: boolean;

  onToggleFollow: () => void;
  onEdit: () => void;
  onShowFollowers: () => void;
  onShowFollowings: () => void;
}

export default function ProfileMini({
  user,
  isMe,
  followBusy,
  onToggleFollow,
  onEdit,
  onShowFollowers,
  onShowFollowings,
}: ProfileMiniProps) {
  return (
    <section className="profile-mini">
      <div className="retro-titlebar">
        <span>PROFILE</span>

        <div className="retro-buttons"></div>
      </div>

      <div className="profile-mini-content">
        <div className="profile-mini-avatar">
          {user.profileImageUrl ? (
            <img src={user.profileImageUrl} alt={user.nickname} />
          ) : (
            <span className="profile-avatar-placeholder">♡</span>
          )}
        </div>

        <h2 className="profile-mini-name">{user.nickname}</h2>

        {user.bio && <p className="profile-mini-bio">{user.bio}</p>}

        <div className="profile-mini-divider" />

        <div className="profile-mini-meta">
          <div
            className="pf-clickable"
            role="button"
            tabIndex={0}
            onClick={onShowFollowings}
            onKeyDown={(e) => e.key === "Enter" && onShowFollowings()}
          >
            <span>following</span>
            <strong>{user.followingCount ?? 0}</strong>
          </div>

          <div
            className="pf-clickable"
            role="button"
            tabIndex={0}
            onClick={onShowFollowers}
            onKeyDown={(e) => e.key === "Enter" && onShowFollowers()}
          >
            <span>followers</span>
            <strong>{user.followerCount ?? 0}</strong>
          </div>
        </div>

        <div className="pf-actions">
          {isMe ? (
            <button type="button" className="pf-button" onClick={onEdit}>
              프로필 수정
            </button>
          ) : (
            <button
              type="button"
              className={`pf-button ${user.isFollowing ? "" : "primary"}`}
              onClick={onToggleFollow}
              disabled={followBusy}
            >
              {user.isFollowing ? "팔로잉 ✓" : "팔로우 +"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
