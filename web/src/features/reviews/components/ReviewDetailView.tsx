"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Headphones,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { WicktaleLoader } from "@/features/layout";
import {
  getPlaybackTime,
  subscribePlaybackSeek,
  usePlayerStore,
} from "@/features/player";
import {
  ChapterOrnament,
  findActiveSegmentIndex,
  HangingLanternDecor,
  MarginLeavesDecor,
  PaperCornerFlower,
  ReaderAudioBar,
  RibbonBookmark,
} from "@/features/stories";
import { REVIEW_COPY, SAMPLE_REVIEWS } from "../data/sampleReviews";
import type { BookReviewDetail } from "../types/review";
import { loadReviewDetail, loadReviewMedia } from "../utils/reviewApi";

const REVIEW_TRACK_PREFIX = "review:";

export function ReviewDetailView({ slug }: { readonly slug: string }) {
  const [review, setReview] = useState<BookReviewDetail | null | undefined>(
    undefined,
  );
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioStatus, setAudioStatus] = useState<"idle" | "loading" | "error">(
    "idle",
  );
  const [audioBarVisible, setAudioBarVisible] = useState(false);

  const paragraphRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const activeIndexRef = useRef(-1);

  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();
  const trackId = `${REVIEW_TRACK_PREFIX}${slug}`;
  const isCurrentTrack = currentTrack?.storyId === trackId;
  const isReviewPlaying = isCurrentTrack && isPlaying;

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const remote = await loadReviewDetail(slug, controller.signal);
        if (remote) {
          setReview(remote);
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
      }
      const fallback = SAMPLE_REVIEWS.find((item) => item.slug === slug) ?? null;
      if (!controller.signal.aborted) {
        setReview(fallback);
      }
    };
    void load();
    return () => controller.abort();
  }, [slug]);

  const hasSyncTimestamps = Boolean(
    review?.segments.some((segment) => segment.endTime > segment.startTime),
  );

  // Highlight đoạn đang đọc bằng DOM ref + requestAnimationFrame (không đưa currentTime vào state)
  useEffect(() => {
    const paintActive = (seconds: number) => {
      if (!review || !hasSyncTimestamps) return;
      const nextIndex = findActiveSegmentIndex(review.segments, seconds);
      if (nextIndex === activeIndexRef.current) return;

      const prevEl = paragraphRefs.current[activeIndexRef.current];
      if (prevEl) {
        prevEl.removeAttribute("data-active");
      }
      const nextEl = paragraphRefs.current[nextIndex];
      if (nextEl) {
        nextEl.setAttribute("data-active", "true");
      }
      activeIndexRef.current = nextIndex;
    };

    if (!isCurrentTrack || !hasSyncTimestamps) {
      return;
    }

    paintActive(getPlaybackTime());
    const unsubscribe = subscribePlaybackSeek(paintActive);

    if (!isReviewPlaying) {
      return unsubscribe;
    }

    let rafId = 0;
    const tick = () => {
      paintActive(getPlaybackTime());
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      unsubscribe();
    };
  }, [hasSyncTimestamps, isCurrentTrack, isReviewPlaying, review]);

  const handleTogglePlay = async () => {
    if (!review || !review.hasAudio) return;

    if (isCurrentTrack) {
      togglePlay();
      setAudioBarVisible(true);
      return;
    }

    let resolvedAudioUrl = audioUrl;
    if (!resolvedAudioUrl) {
      setAudioStatus("loading");
      const controller = new AbortController();
      try {
        const media = await loadReviewMedia(review.slug, controller.signal);
        if (!media.audioUrl) {
          setAudioStatus("error");
          return;
        }
        resolvedAudioUrl = media.audioUrl;
        setAudioUrl(resolvedAudioUrl);
        setAudioStatus("idle");
      } catch {
        setAudioStatus("error");
        return;
      }
    }

    selectTrack(
      {
        storyId: trackId,
        title: review.bookTitle,
        chapterTitle: `${REVIEW_COPY.listenHeading}: ${review.reviewTitle}`,
        chapterSlug: review.slug,
        rightsLabel: "Review sách",
        durationLabel: review.durationLabel,
        durationSeconds: review.durationSeconds,
        audioUrl: resolvedAudioUrl,
        startTime: 0,
        isSyntheticVoice: review.isSyntheticVoice,
      },
      true,
    );
    setAudioBarVisible(true);
  };

  if (review === undefined) {
    return <WicktaleLoader label="Đang tải bài review..." />;
  }

  if (!review) {
    return (
      <section className="mx-auto max-w-2xl space-y-4 py-8">
        <p className="text-base text-ink-secondary">
          Không tìm thấy bài review bạn yêu cầu.
        </p>
        <Link
          href="/review-sach"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 text-sm font-semibold text-sage hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{REVIEW_COPY.backToList}</span>
        </Link>
      </section>
    );
  }

  return (
    <div className="relative pb-10">
      {/* Họa tiết đèn lồng & lá thảo mộc ở lề trang trên màn hình lớn */}
      <HangingLanternDecor />
      <MarginLeavesDecor />

      <div className="relative z-10 mx-auto mb-4 w-full max-w-[46rem]">
        <Link
          href="/review-sach"
          className="inline-flex min-h-[var(--touch-min)] items-center gap-2 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{REVIEW_COPY.backToList}</span>
        </Link>
      </div>

      {/* Tờ giấy viết thư cổ điển ở trung tâm */}
      <div className="relative z-10 mx-auto w-full max-w-[46rem]">
        <div className="relative rounded-2xl border border-line-strong/60 bg-surface p-1.5 shadow-[var(--shadow-float)] sm:p-2.5">
          {/* Dải ruy-băng đánh dấu trang góc trên phải */}
          <div className="pointer-events-none absolute -top-1 right-6 z-20 sm:right-10">
            <RibbonBookmark />
          </div>

          {/* Khung giấy viết thư bên trong */}
          <article className="relative rounded-xl border border-line/80 bg-surface px-5 pt-7 pb-10 text-ink sm:px-12 sm:pt-10 sm:pb-12">
            {/* Nhành hoa ép khô góc trên trái */}
            <div className="pointer-events-none absolute top-2 left-2 sm:top-3 sm:left-3">
              <PaperCornerFlower />
            </div>

            {/* Tiêu đề sách & bài review căn giữa theo bố cục giấy viết thư */}
            <header className="relative mx-auto max-w-lg pt-3 text-center sm:pt-2">
              <div className="flex items-center justify-center gap-3 text-xs font-medium tracking-wider text-ink-secondary sm:text-sm">
                <span aria-hidden="true" className="h-px w-8 bg-sage/50 sm:w-10" />
                <span>
                  {review.bookTitle} • {review.bookAuthor}
                </span>
                <span aria-hidden="true" className="h-px w-8 bg-sage/50 sm:w-10" />
              </div>

              <h1 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                {review.reviewTitle}
              </h1>

              <div className="mt-3">
                <ChapterOrnament />
              </div>
            </header>

            {/* Khối Nghe bài review */}
            <section
              aria-labelledby="review-audio-heading"
              className="mx-auto mt-7 max-w-[60ch] rounded-xl border border-line bg-page/70 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <h2
                    id="review-audio-heading"
                    className="flex items-center gap-2 text-sm font-bold text-ink"
                  >
                    <Headphones
                      className="h-4 w-4 text-sage"
                      aria-hidden="true"
                    />
                    <span>{REVIEW_COPY.listenHeading}</span>
                    {review.durationSeconds > 0 && (
                      <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                        ({review.durationLabel})
                      </span>
                    )}
                  </h2>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {REVIEW_COPY.listenNote}
                  </p>
                </div>

                {review.hasAudio ? (
                  <button
                    type="button"
                    onClick={() => void handleTogglePlay()}
                    disabled={audioStatus === "loading"}
                    className="inline-flex min-h-[var(--touch-min)] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-pill bg-ink px-4 text-xs font-semibold text-page transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                  >
                    {isReviewPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{REVIEW_COPY.pauseButton}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {audioStatus === "loading"
                            ? REVIEW_COPY.loadingAudio
                            : REVIEW_COPY.listenButton}
                        </span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="inline-flex min-h-[36px] shrink-0 items-center rounded-pill border border-line bg-surface px-3 text-xs font-medium text-ink-muted">
                    Đang cập nhật audio
                  </span>
                )}
              </div>

              {!review.hasAudio && (
                <p className="mt-2 text-xs text-ink-muted">
                  {REVIEW_COPY.noAudioNote}
                </p>
              )}
              {audioStatus === "error" && (
                <p role="alert" className="mt-2 text-xs text-error">
                  {REVIEW_COPY.audioErrorNote}
                </p>
              )}
            </section>

            {/* Toàn văn bài review */}
            <div className="mx-auto mt-7 max-w-[60ch] space-y-4 font-serif text-[17px] leading-8 sm:mt-8">
              {review.segments.map((segment, index) => (
                <p
                  key={segment.id}
                  ref={(el) => {
                    paragraphRefs.current[index] = el;
                  }}
                  className="rounded-md px-2 py-1 text-ink/90 transition-colors data-[active=true]:bg-[var(--bg-reading-highlight)] data-[active=true]:text-ink"
                >
                  {segment.text}
                </p>
              ))}
            </div>

            {/* Mục Cuốn này hợp với ai? */}
            <section
              aria-labelledby="who-is-it-for-heading"
              className="mx-auto mt-9 max-w-[60ch] space-y-2 border-t border-line pt-6"
            >
              <h2
                id="who-is-it-for-heading"
                className="flex items-center gap-2 font-serif text-lg font-bold text-ink"
              >
                <Sparkles
                  className="h-4.5 w-4.5 text-sage"
                  aria-hidden="true"
                />
                <span>{REVIEW_COPY.whoHeading}</span>
              </h2>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                {review.whoIsItFor}
              </p>
            </section>

            {/* Liên kết affiliate tùy chọn */}
            {review.affiliateUrl && (
              <aside
                aria-label="Liên kết tham khảo sách"
                className="mx-auto mt-6 flex max-w-[60ch] flex-col gap-3 rounded-xl border border-line bg-page/70 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {REVIEW_COPY.affiliateDisclosure}
                </p>
                <a
                  href={review.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="inline-flex min-h-[var(--touch-min)] shrink-0 items-center justify-center gap-2 rounded-pill border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
                >
                  <span>
                    {review.affiliateLabel?.trim() ||
                      REVIEW_COPY.affiliateButtonDefault}
                  </span>
                  <ExternalLink
                    className="h-4 w-4 text-sage"
                    aria-hidden="true"
                  />
                </a>
              </aside>
            )}
          </article>
        </div>
      </div>

      {/* Thanh điều khiển audio dính dưới màn hình khi đang phát */}
      {review.hasAudio && audioBarVisible && (
        <ReaderAudioBar
          storyId={trackId}
          chapterSlug={review.slug}
          durationSeconds={review.durationSeconds}
          durationLabel={review.durationLabel}
          audioStatus={audioStatus}
          initialTime={0}
          onTogglePlay={() => void handleTogglePlay()}
          onHide={() => setAudioBarVisible(false)}
        />
      )}
    </div>
  );
}
