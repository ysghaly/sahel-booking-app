import type { BookerSummary } from "@/lib/bookers";
import { getBookedDateAppearance } from "@/lib/profile-color";

type ProfileColorLegendProps = {
  bookers: BookerSummary[];
  className?: string;
};

export function ProfileColorLegend({
  bookers,
  className = "",
}: ProfileColorLegendProps) {
  return (
    <aside
      className={[
        "w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950",
        "sm:fixed sm:left-4 sm:top-4 sm:z-10 sm:w-56 sm:max-w-none",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Profiles
      </h2>

      <ul className="mt-3 space-y-2">
        {bookers.map((booker) => {
          const appearance = getBookedDateAppearance(booker.profileColor);

          return (
            <li key={booker.id} className="flex items-center gap-3">
              <span
                className={[
                  "inline-block h-4 w-4 shrink-0 rounded-full border border-zinc-200 dark:border-zinc-700",
                  appearance.className,
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={appearance.style}
                aria-hidden
              />
              <span className="text-sm text-zinc-800 dark:text-zinc-200">
                {booker.name}
              </span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
