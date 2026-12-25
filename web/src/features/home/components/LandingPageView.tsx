import Link from "next/link";
import { KeyRound, ShieldCheck } from "lucide-react";
import {
  CONTINUE_STORIES,
  HERO_STORY,
  LANDING_COPY,
  MOOD_CATEGORIES,
} from "../data/sampleStories";
import { AmbientMixerCard } from "./AmbientMixerCard";
import { FeaturedStoriesSection } from "./FeaturedStoriesSection";
import { HeroShowcase } from "./HeroShowcase";
import { MoodCategoriesSection } from "./MoodCategoriesSection";
import { SleepTimerCard } from "./SleepTimerCard";

export function LandingPageView() {
  return (
    <div className="space-y-6">
      {/* Lời chào mở đầu */}
      <header className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {LANDING_COPY.greetingTitle}
        </h1>
        <p className="max-w-2xl text-sm text-ink-secondary sm:text-base">
          {LANDING_COPY.greetingSubtitle}
        </p>
      </header>

      {/* Bố cục chính 2 cột trên desktop */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-8">
          <HeroShowcase story={HERO_STORY} />
          <FeaturedStoriesSection stories={CONTINUE_STORIES} />
          <MoodCategoriesSection categories={MOOD_CATEGORIES} />
        </div>

        <aside
          aria-label="Tiện ích và tài khoản"
          className="space-y-5 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
        >
          <section className="rounded-lg border border-line bg-gradient-to-br from-surface to-lantern-soft/35 p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-lantern"
              >
                <KeyRound className="h-4 w-4" />
              </span>
              <div className="space-y-1">
                <h2 className="text-xs font-bold tracking-wide text-ink uppercase">
                  {LANDING_COPY.memberCardTitle}
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {LANDING_COPY.memberCardDescription}
                </p>
              </div>
            </div>
            <Link
              href="/dang-ky"
              className="mt-4 flex min-h-[var(--touch-min)] w-full items-center justify-center rounded-pill bg-gradient-to-r from-lantern-soft to-lantern text-xs font-bold text-on-accent shadow-xs transition-opacity hover:opacity-95"
            >
              {LANDING_COPY.memberCardCta}
            </Link>
          </section>

          <SleepTimerCard />
          <AmbientMixerCard />

          <section className="rounded-lg border border-line bg-surface p-5 shadow-[var(--shadow-soft)]">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-sage"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-xs font-bold tracking-wide text-ink uppercase">
                  {LANDING_COPY.rightsNoticeTitle}
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  {LANDING_COPY.rightsNoticeBody}
                </p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
