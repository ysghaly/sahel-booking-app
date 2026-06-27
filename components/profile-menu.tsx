"use client";

import { useEffect, useRef, useState } from "react";
import { getProfileLabel, type ProfileId } from "@/lib/profile";

type ProfileMenuProps = {
  profileId: ProfileId;
  onSwitch: () => void;
  onProfileColorChange?: (
    profileId: ProfileId,
    profileColor: string | null,
  ) => void;
};

const DEFAULT_PICKER_COLOR = "#fbbf24";
const COLOR_SAVE_DELAY_MS = 500;

function ProfileIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className="h-5 w-5"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.314 3.582-6 8-6s8 2.686 8 6" />
    </svg>
  );
}

export function ProfileMenu({
  profileId,
  onSwitch,
  onProfileColorChange,
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [profileColor, setProfileColor] = useState<string | null>(null);
  const [pickerColor, setPickerColor] = useState(DEFAULT_PICKER_COLOR);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPendingSave, setIsPendingSave] = useState(false);
  const [colorError, setColorError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingColorRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    let cancelled = false;

    async function loadProfileColor() {
      setIsLoading(true);
      setColorError(null);

      try {
        const response = await fetch(`/api/bookers/${profileId}`);
        if (!response.ok) {
          throw new Error("Failed to load profile color.");
        }

        const data = (await response.json()) as {
          booker: { profileColor: string | null };
        };

        if (cancelled) {
          return;
        }

        setProfileColor(data.booker.profileColor);
        setPickerColor(data.booker.profileColor ?? DEFAULT_PICKER_COLOR);
      } catch {
        if (!cancelled) {
          setColorError("Could not load profile color.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProfileColor();

    return () => {
      cancelled = true;
    };
  }, [open, profileId]);

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (open) {
      return;
    }

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }

    const pendingColor = pendingColorRef.current;
    pendingColorRef.current = null;

    if (pendingColor !== null) {
      void saveProfileColor(pendingColor);
    }
  }, [open]);

  async function saveProfileColor(nextColor: string | null) {
    setIsSaving(true);
    setColorError(null);

    try {
      const response = await fetch(`/api/bookers/${profileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileColor: nextColor }),
      });

      if (!response.ok) {
        throw new Error("Failed to save profile color.");
      }

      const data = (await response.json()) as {
        booker: { profileColor: string | null };
      };

      setProfileColor(data.booker.profileColor);
      setPickerColor(data.booker.profileColor ?? DEFAULT_PICKER_COLOR);
      onProfileColorChange?.(profileId, data.booker.profileColor);
    } catch {
      setColorError("Could not save profile color.");
    } finally {
      setIsSaving(false);
      setIsPendingSave(false);
    }
  }

  function clearPendingSave() {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    pendingColorRef.current = null;
    setIsPendingSave(false);
  }

  function scheduleProfileColorSave(nextColor: string) {
    pendingColorRef.current = nextColor;
    setIsPendingSave(true);
    setColorError(null);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      const colorToSave = pendingColorRef.current;
      pendingColorRef.current = null;
      saveTimeoutRef.current = null;

      if (colorToSave !== null) {
        void saveProfileColor(colorToSave);
      } else {
        setIsPendingSave(false);
      }
    }, COLOR_SAVE_DELAY_MS);
  }

  function handleColorChange(nextColor: string) {
    setPickerColor(nextColor);
    scheduleProfileColorSave(nextColor);
  }

  function handleResetColor() {
    clearPendingSave();
    setPickerColor(DEFAULT_PICKER_COLOR);
    void saveProfileColor(null);
  }

  function handleSwitch() {
    setOpen(false);
    onSwitch();
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close profile menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 touch-manipulation bg-transparent"
        />
      )}

      <div ref={menuRef} className="fixed top-4 right-4 z-50">
        <button
          type="button"
          aria-label="Profile menu"
          aria-expanded={open}
          aria-haspopup="true"
          onClick={() => setOpen((current) => !current)}
          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition-colors hover:bg-zinc-50 active:scale-95 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
        >
          <ProfileIcon />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label="Profile menu"
            className="absolute right-0 mt-2 w-56 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-700 dark:bg-zinc-950"
          >
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Signed in as
          </p>
          <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-50">
            {getProfileLabel(profileId)}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                Profile color
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {isSaving || isPendingSave ? "Saving..." : profileColor ?? "Default"}
              </p>
            </div>

            <button
              type="button"
              disabled={isLoading || isSaving || isPendingSave}
              onClick={() => colorInputRef.current?.click()}
              aria-label="Choose profile color"
              className="relative h-10 w-10 shrink-0 rounded-full border-2 border-zinc-200 shadow-sm transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700"
              style={{ backgroundColor: pickerColor }}
            />
            <input
              ref={colorInputRef}
              type="color"
              value={pickerColor}
              disabled={isLoading || isSaving || isPendingSave}
              onChange={(event) => handleColorChange(event.target.value)}
              className="sr-only"
              tabIndex={-1}
            />
          </div>

          {profileColor && (
            <button
              type="button"
              disabled={isLoading || isSaving || isPendingSave}
              onClick={handleResetColor}
              className="mt-2 text-xs text-zinc-500 underline-offset-2 hover:text-zinc-800 hover:underline disabled:cursor-not-allowed disabled:opacity-60 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Reset to default
            </button>
          )}

          {colorError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">{colorError}</p>
          )}

          <button
            type="button"
            onClick={handleSwitch}
            className="mt-4 inline-flex h-11 w-full touch-manipulation items-center justify-center rounded-full border border-zinc-200 px-4 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 active:scale-[0.99] dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            Switch profile
          </button>
        </div>
      )}
      </div>
    </>
  );
}
