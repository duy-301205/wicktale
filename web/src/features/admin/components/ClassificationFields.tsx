import { formatLabels, optionKey, originLabels } from "@/features/stories";
import type { StoryDraft } from "../store/useAdminStore";
import styles from "@/styles/selectPicker.module.css";

const control =
  "h-11 w-full rounded-pill border border-line bg-page px-4 text-sm text-ink focus:border-line-strong focus:outline-none";
const field = "block space-y-1.5 text-xs font-semibold text-ink";

interface ClassificationFieldsProps {
  draft: StoryDraft;
  updateDraft: (patch: Partial<StoryDraft>) => void;
}

export function ClassificationFields({
  draft,
  updateDraft,
}: ClassificationFieldsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className={field}>
        <span>Hình thức</span>
        <select
          className={`${styles.filter} ${control}`}
          value={draft.format ?? ""}
          onChange={(event) =>
            updateDraft({ format: optionKey(formatLabels, event.target.value) })
          }
        >
          <option value="">Chưa phân loại</option>
          {Object.entries(formatLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        <span>Nguồn gốc</span>
        <select
          className={`${styles.filter} ${control}`}
          value={draft.origin ?? ""}
          onChange={(event) =>
            updateDraft({ origin: optionKey(originLabels, event.target.value) })
          }
        >
          <option value="">Chưa phân loại</option>
          {Object.entries(originLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
