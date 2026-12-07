import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getRankings, RANKING_PAGE_SIZE } from "../services/homeService";

import type { RankingItem } from "../types/feed";

export default function RankingPreview() {
  const navigate = useNavigate();

  const [items, setItems] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getRankings(0)
      .then((page) => {
        if (cancelled) return;

        setItems(page);
        setHasMore(page.length >= RANKING_PAGE_SIZE);
      })
      .catch((e) => {
        if (cancelled) return;

        setError(e instanceof Error ? e.message : "불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // offset = 지금까지 불러온 개수
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);

      const page = await getRankings(items.length);

      setItems((prev) => [...prev, ...page]);
      setHasMore(page.length >= RANKING_PAGE_SIZE);
    } catch (e) {
      setError(e instanceof Error ? e.message : "불러오지 못했습니다.");
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, items.length, loadingMore]);

  const reload = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  if (loading) {
    return (
      <section className="ranking-section">
        <div className="feed-state">불러오는 중...</div>
      </section>
    );
  }

  if (error && items.length === 0) {
    return (
      <section className="ranking-section">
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
      <section className="ranking-section">
        <div className="feed-state">
          <p>아직 랭킹에 오른 일기가 없어요.</p>
          <p>AI 점수가 매겨진 공개 일기만 표시돼요.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="ranking-section">
      <div className="ranking-window">
        <div className="ranking-window-header">
          <span>RANKING</span>

          <span>TOP {String(items.length).padStart(2, "0")}</span>
        </div>

        <div className="ranking-list">
          {items.map((item) => (
            <article
              key={item.diaryId}
              className={`ranking-item ${item.rank <= 3 ? "top-ranking" : ""}`}
              onClick={() => navigate(`/diary/${item.diaryId}`)}
              style={{ cursor: "pointer" }}
            >
              <div className="ranking-number">
                {String(item.rank).padStart(2, "0")}
              </div>

              <div className="ranking-avatar">
                {item.thumbnailUrl ? (
                  <img src={item.thumbnailUrl} alt="" />
                ) : item.rank === 1 ? (
                  "♕"
                ) : (
                  "♡"
                )}
              </div>

              <div className="ranking-info">
                <h3>{item.title}</h3>

                <span>
                  @{item.authorNickname} · {item.totalScore}점
                </span>
              </div>

              <div className="ranking-arrow">→</div>
            </article>
          ))}
        </div>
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
