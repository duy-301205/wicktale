import type { SyncSegment } from "../types/story";

/**
 * Tìm chỉ số đoạn văn đang phát tại thời điểm `currentTime` bằng binary search.
 * Trả về -1 nếu danh sách rỗng hoặc chưa tới đoạn đầu tiên.
 */
export function findActiveSegmentIndex(
  segments: readonly SyncSegment[],
  currentTime: number
): number {
  if (segments.length === 0 || currentTime < 0) {
    return -1;
  }

  let low = 0;
  let high = segments.length - 1;
  let candidate = -1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const segment = segments[mid];
    if (!segment) {
      break;
    }

    if (currentTime >= segment.startTime && currentTime < segment.endTime) {
      return mid;
    }

    if (currentTime >= segment.startTime) {
      candidate = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  // Nếu đã vượt qua endTime của đoạn cuối cùng thì giữ highlight ở đoạn cuối.
  const lastIndex = segments.length - 1;
  const lastSegment = segments[lastIndex];
  if (lastSegment && currentTime >= lastSegment.endTime) {
    return lastIndex;
  }

  return candidate;
}

export function formatPlaybackTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
