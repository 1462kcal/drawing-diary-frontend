import { useNavigate } from "react-router-dom";

import type { FeedDiary } from "../types/feed";

interface FeedCardProps {
  item: FeedDiary;
  index?: number;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}.${month}.${day}`;
}

export default function FeedCard({ item, index = 0 }: FeedCardProps) {
  const navigate = useNavigate();

  const { author } = item;

  const goToDiary = () => navigate(`/diary/${item.id}`);

  // 카테고리가 있으면 카테고리, 없으면 태그를 보여줌
  const label = item.categoryName
    ? `# ${item.categoryName}`
    : item.tags.length > 0
      ? item.tags.map((tag) => `#${tag.name}`).join(" ")
      : "# 그림일기";

  return (
    <article className={`feed-card feed-card-${index % 3}`}>
      <div className="feed-card-top">
        <div
          className="feed-author"
          onClick={() =>
            author.userId > 0 && navigate(`/users/${author.userId}`)
          }
          style={{ cursor: author.userId > 0 ? "pointer" : "default" }}
        >
          <div className="feed-author-avatar">
            {author.profileImageUrl ? (
              <img src={author.profileImageUrl} alt="" />
            ) : (
              <span>♡</span>
            )}
          </div>

          <div>
            <strong>@{author.nickname}</strong>

            <span>just posted</span>
          </div>
        </div>

        <span className="feed-card-date">{formatDate(item.createdAt)}</span>
      </div>

      <div className="feed-card-paper">
        <div className="feed-card-category">{label}</div>

        <h3>{item.title}</h3>

        <div className="feed-image">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} />
          ) : (
            <div className="empty-feed-image">
              <span>♡</span>
              <small>drawing diary</small>
            </div>
          )}
        </div>

        <p>{item.content}</p>
      </div>

      <div className="feed-card-bottom">
        <div className="feed-reactions">
          {/* 좋아요/댓글은 3단계(일기 상세)에서 연결 */}
          <button type="button" aria-label="좋아요" onClick={goToDiary}>
            ♡
          </button>

          <button type="button" aria-label="댓글" onClick={goToDiary}>
            ○
          </button>
        </div>

        <button type="button" className="text-button" onClick={goToDiary}>
          view diary →
        </button>
      </div>
    </article>
  );
}
