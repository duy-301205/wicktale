"use client";

import Image, { type ImageProps } from "next/image";
import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { buildCoverUrl } from "../utils/coverUrl";

interface StoryCoverProps extends Omit<ImageProps, "src"> {
  readonly slug: string;
  readonly src: string;
}

export function StoryCover({
  slug,
  src,
  alt,
  onError,
  ...props
}: StoryCoverProps) {
  const [cover, setCover] = useState<{ slug: string; url: string }>();
  const [failedUrl, setFailedUrl] = useState<string>();

  useEffect(() => {
    const coverBase = process.env.NEXT_PUBLIC_COVER_BASE_URL;
    if (!coverBase || src.startsWith("https://")) return;

    const controller = new AbortController();
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    const loadCover = async () => {
      const response = await fetch(
        new URL(`/v1/stories/${encodeURIComponent(slug)}`, apiBase),
        { signal: controller.signal },
      );
      if (!response.ok) return;
      const data: unknown = await response.json();
      if (!data || typeof data !== "object" || !("cover_key" in data)) return;
      if (typeof data.cover_key !== "string") return;

      const url = buildCoverUrl(coverBase, data.cover_key);
      if (url && !controller.signal.aborted) setCover({ slug, url });
    };

    // Keep the bundled cover visible when the catalog or public bucket is unavailable.
    void loadCover().catch(() => undefined);
    return () => controller.abort();
  }, [slug, src]);

  const remoteSource = src.startsWith("https://")
    ? src
    : cover?.slug === slug
      ? cover.url
      : undefined;
  const remoteUrl = remoteSource !== failedUrl ? remoteSource : undefined;
  const imageSrc = remoteUrl ?? (src.startsWith("https://") ? "" : src);
  if (!imageSrc || imageSrc === failedUrl) {
    return (
      <div
        className="absolute inset-0 grid place-items-center bg-sage-soft text-sage"
        role="img"
        aria-label={alt}
      >
        <BookOpen aria-hidden="true" className="h-1/3 w-1/3 max-w-12" />
      </div>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      src={imageSrc}
      unoptimized={Boolean(remoteUrl) || props.unoptimized}
      onError={(event) => {
        setFailedUrl(imageSrc);
        onError?.(event);
      }}
    />
  );
}
