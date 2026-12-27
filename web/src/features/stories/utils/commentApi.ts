import { getAccessToken } from "@/features/auth";
import { readCount, record, storyRequest } from "./storyApi";

export const COMMENT_PAGE_SIZE = 20;

export interface LiveComment {
  readonly id: number;
  readonly authorId: string;
  readonly authorName: string;
  readonly createdAt: string;
  readonly content: string;
}

export function parseLiveComment(input: unknown): LiveComment {
  const row = record(input);
  if (
    typeof row.id !== "number" ||
    !Number.isSafeInteger(row.id) ||
    typeof row.author_id !== "string" ||
    typeof row.author_name !== "string" ||
    typeof row.content !== "string" ||
    typeof row.created_at !== "string" ||
    !Number.isFinite(Date.parse(row.created_at))
  ) {
    throw new Error("Invalid comment");
  }
  return {
    id: row.id,
    authorId: row.author_id,
    authorName: row.author_name,
    content: row.content,
    createdAt: row.created_at,
  };
}

export function parseCommentPage<T>(
  input: unknown,
  parse: (item: unknown) => T,
) {
  const page = record(input);
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean")
    throw new Error("Invalid comment page");
  return { items: page.items.map(parse), hasMore: page.has_more };
}

const commentsPath = (slug: string) =>
  `/v1/stories/${encodeURIComponent(slug)}/comments`;

export async function loadComments(
  slug: string,
  page: number,
  signal: AbortSignal,
) {
  const query = `limit=${COMMENT_PAGE_SIZE}&offset=${page * COMMENT_PAGE_SIZE}`;
  const data = record(
    await storyRequest(`${commentsPath(slug)}?${query}`, signal),
  );
  return {
    ...parseCommentPage(data, parseLiveComment),
    total: readCount(data.total),
  };
}

export async function writeComment(
  slug: string,
  method: "POST" | "PATCH" | "DELETE",
  id?: number,
  content?: string,
) {
  const path =
    id === undefined ? commentsPath(slug) : `${commentsPath(slug)}/${id}`;
  await storyRequest(
    path,
    new AbortController().signal,
    await getAccessToken(),
    {
      method,
      body: content === undefined ? undefined : { content },
    },
  );
}
