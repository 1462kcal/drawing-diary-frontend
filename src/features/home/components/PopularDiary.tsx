import { useNavigate } from "react-router-dom";

import { useDiaryPages } from "../hooks/useDiaryPages";
import { getExplore } from "../services/homeService";

import type { FeedDiary } from "../types/feed";

const fetchExplore = (cursor?: number): Promise<FeedDiary[]> =>
  getExplore(cursor);

export default function PopularDiary() {
  const navigate = useNavigate();

  const { items, loading, loadingMore, error, hasMore, loadMore, reload } =
    useDiaryPages(fetchExplore);

  if (loading) {
    return (
      <section className="popular-section">
        <div className="feed-state">불러오는 중...</div>
      </section>
    );
  }

  if (error && items.length === 0) {
    return (
      <section className="popular-section">
        <div className="feed-state">
          <p>! {error}</p>

          <button type="button" className="text-button" onClick={reload}>
            다시 시도 →
          </button>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="popular-section">
        <div className="feed-state">아직 공개된 일기가 없어요.</div>
      </section>
    );
  }

  return (
    <section className="popular-section">
      <div className="popular-grid">
        {items.map((diary, index) => (
          <article
            key={diary.id}
            className="popular-card"
            onClick={() => navigate(`/diary/${diary.id}`)}
            style={{ cursor: "pointer" }}
          >
            <div className="popular-card-number">
              {String(index + 1).padStart(2, "0")}
            </div>

            <div className="popular-card-image">
              {diary.imageUrl ? (
                <img src={diary.imageUrl} alt={diary.title} />
              ) : (
                <span>♡</span>
              )}
            </div>

            <div className="popular-card-author">@{diary.author.nickname}</div>

            <h3>{diary.title}</h3>

            <p>{diary.content}</p>

            <div className="popular-card-footer">
              <span>{diary.categoryName ? `# ${diary.categoryName}` : ""}</span>

              <span>read →</span>
            </div>
          </article>
        ))}
      </div>

      {error && <p className="feed-state">! {error}</p>}

      {hasMore && (
        <div className="feed-more">
          <button
            type="button"
            className="text-button"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "불러오는 중..." : "더 보기 ↓"}
          </button>
        </div>
      )}
    </section>
  );
}
