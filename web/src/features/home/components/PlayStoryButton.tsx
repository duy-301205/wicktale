"use client";

import { Headphones, Pause, Play } from "lucide-react";
import { usePlayerStore } from "@/features/player";
import type { StoryItem } from "../data/sampleStories";

interface PlayStoryButtonProps {
  readonly story: StoryItem;
  readonly label: string;
  readonly variant?: "primary" | "secondary";
}

export function PlayStoryButton({
  story,
  label,
  variant = "primary",
}: PlayStoryButtonProps) {
  const { currentTrack, isPlaying, selectTrack, togglePlay } = usePlayerStore();
  const isCurrentStory = currentTrack?.storyId === story.id;
  const isCurrentlyPlaying = isCurrentStory && isPlaying;

  const handleClick = () => {
    if (isCurrentStory) {
      togglePlay();
      return;
    }

    selectTrack({
      storyId: story.id,
      title: story.title,
      chapterTitle: story.chapterTitle,
      rightsLabel: story.rightsLabel,
      durationLabel: story.durationLabel,
      isSyntheticVoice: story.isSyntheticVoice,
    });
  };

  if (variant === "secondary") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-[var(--touch-min)] w-full items-center justify-center gap-2 rounded-pill border border-line bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-sage-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
      >
        {isCurrentlyPlaying ? (
          <Pause className="h-3.5 w-3.5 text-lantern" aria-hidden="true" />
        ) : (
          <Headphones className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
        )}
        <span>{isCurrentlyPlaying ? "Đang phát" : label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2.5 rounded-pill bg-gradient-to-r from-lantern-soft to-lantern px-6 text-sm font-bold text-on-accent shadow-[var(--shadow-soft)] transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lantern"
    >
      {isCurrentlyPlaying ? (
        <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
      )}
      <span>{isCurrentlyPlaying ? "Đang phát chương này" : label}</span>
    </button>
  );
}

