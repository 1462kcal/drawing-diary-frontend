import { ArrowLeft } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import MoodSummary from "../features/diary/components/MoodSummary";
import { getDiary } from "../features/diary/services/diaryDetailService";
import { formatDate } from "../features/diary/utils/format";
import { analyzeDiaryMood } from "../features/diary/utils/mood";
import type { MoodResult } from "../features/diary/utils/mood";
import { getMyDiaries } from "../features/profile/services/profileService";
import type { Diary } from "../features/profile/types/profile";

import "../features/diary/styles/diary-detail.css";

const MAX_ITEMS = 30;

type MoodState = MoodResult | "loading" | "error";

// 목록 썸네일 URL로 먼저 분석하고, 안 되면(CORS 등) 상세의 원본 그림으로 다시 시도
async function analyzeListDiary(diary: Diary): Promise<MoodResult> {
  try {
    return await analyzeDiaryMood({
      id: diary.id,
      imageUrl: diary.thumbnailUrl ?? diary.imageUrl,
    });
  } catch {
    const detail = await getDiary(diary.id);
    return analyzeDiaryMood(detail);
  }
}

export default function MoodTrackerPage() {
  const navigate = useNavigate();

  const [diaries, setDiaries] = useState<Diary[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [moods, setMoods] = useState<Record<number, MoodState>>({});

  useEffect(() => {
    let cancelled = false;

    getMyDiaries()
      .then((list) => {
        if (cancelled) return;

        const recent = [...list]
          .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
          .slice(0, MAX_ITEMS);

        setDiaries(recent);

        // 하나씩 분석하면서 끝나는 대로 화면에 반영
        recent.forEach((diary) => {
          setMoods((prev) => ({ ...prev, [diary.id]: "loading" }));
          analyzeListDiary(diary)
            .then((mood) => {
              if (!cancelled)
                setMoods((prev) => ({ ...prev, [diary.id]: mood }));
            })
            .catch(() => {
              if (!cancelled)
                setMoods((prev) => ({ ...prev, [diary.id]: "error" }));
            });
        });
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "일기를 불러오지 못했어요.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // 분석 끝난 것들의 평균 Pleasure 지수
  const average = useMemo(() => {
    const done = Object.values(moods).filter(
      (m): m is MoodResult => typeof m === "object",
    );
    if (done.length === 0) return null;
    return Math.round(done.reduce((sum, m) => sum + m.score, 0) / done.length);
  }, [moods]);

  return (
    <main className="dd-page">
      <header className="dd-topbar">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate(-1)}
          aria-label="뒤로 가기"
        >
          <ArrowLeft size={22} aria-hidden="true" />
        </button>

        <h1>내 무드 트래커</h1>
      </header>

      <div className="dd-body">
        <section className="mood-intro">
          <p>
            그림의 명도와 채도로 계산한 Pleasure 지수(0.69×명도 + 0.22×채도)를
            일기 날짜별로 볼 수 있어요.
          </p>
          {average !== null && (
            <div className="mood-average">
              <small>평균 Pleasure 지수</small>
              <strong>
                {average}
                <small>점</small>
              </strong>
            </div>
          )}
        </section>

        {loadError && <p className="dd-error">{loadError}</p>}

        {diaries === null && !loadError && (
          <div className="skeleton" style={{ height: 160, borderRadius: 20 }} />
        )}

        {diaries?.length === 0 && (
          <div className="dd-state">아직 발행한 그림일기가 없어요.</div>
        )}

        {diaries?.map((diary) => {
          const mood = moods[diary.id];

          return (
            <article key={diary.id} className="dd-score mood-item">
              <div className="mood-item-head">
                <small>{formatDate(diary.createdAt)}</small>
                <Link to={`/diary/${diary.id}`} className="mood-item-title">
                  {diary.title || "제목 없음"}
                </Link>
              </div>

              {mood === "error" ? (
                <p className="mood-item-error">이 그림은 분석할 수 없어요.</p>
              ) : typeof mood === "object" ? (
                <MoodSummary mood={mood} />
              ) : (
                <div
                  className="skeleton"
                  style={{ height: 96, borderRadius: 12 }}
                />
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}
