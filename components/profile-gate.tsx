"use client";

import { useActionState } from "react";
import {
  signInAction,
  signOutAction,
  type SignInState,
} from "@/app/actions/auth";
import { PROFILES, type ProfileId } from "@/lib/profile";

type ProfileGateProps = {
  initialProfile: ProfileId | null;
  children: (
    profileId: ProfileId,
    switchProfile: () => void,
  ) => React.ReactNode;
};

const initialSignInState: SignInState = { error: null };

const fieldClassName =
  "h-12 w-full touch-manipulation rounded-xl border border-zinc-200 bg-white px-4 text-base text-zinc-900 outline-none transition-colors focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:focus:border-zinc-600";

export function ProfileGate({ initialProfile, children }: ProfileGateProps) {
  const [signInState, formAction, isPending] = useActionState(
    signInAction,
    initialSignInState,
  );

  function handleProfileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const form = event.currentTarget.form;
    if (!form) {
      return;
    }

    const passwordInput = form.elements.namedItem("password");
    if (passwordInput instanceof HTMLInputElement) {
      passwordInput.value = "";
    }
  }

  if (!initialProfile) {
    return (
      <div className="relative z-50 flex min-h-dvh w-full flex-1 flex-col items-center bg-zinc-50 px-4 py-8 sm:py-12 dark:bg-black">
        <main className="flex w-full max-w-lg flex-col items-center gap-8 pb-8">
          <div className="text-center">
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Sign in
            </h1>
            <p className="mt-2 text-zinc-600 dark:text-zinc-400">
              Choose a profile and enter its password.
            </p>
          </div>

          <form action={formAction} className="flex w-full flex-col gap-6">
            <fieldset className="flex w-full flex-col gap-2 border-0 p-0">
              <legend className="mb-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Profile
              </legend>
              <ul className="flex w-full flex-col gap-2" role="list">
                {PROFILES.map((option) => (
                  <li key={option.id}>
                    <label className="flex min-h-12 cursor-pointer touch-manipulation items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 transition-colors has-checked:border-zinc-900 has-checked:bg-zinc-100 active:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:has-checked:border-zinc-100 dark:has-checked:bg-zinc-900 dark:active:bg-zinc-900">
                      <input
                        type="radio"
                        name="profileId"
                        value={option.id}
                        required
                        onChange={handleProfileSelect}
                        className="h-4 w-4 shrink-0 accent-zinc-900 dark:accent-zinc-100"
                      />
                      <span className="font-medium">{option.label}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Password
              </span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                enterKeyHint="go"
                placeholder="Enter password"
                className={fieldClassName}
              />
            </label>

            {signInState.error && (
              <p
                role="alert"
                className="scroll-mt-4 text-sm text-red-600 dark:text-red-400"
              >
                {signInState.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-12 w-full touch-manipulation items-center justify-center rounded-full bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {isPending ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </main>
      </div>
    );
  }

  return (
    <>
      {children(initialProfile, () => {
        void signOutAction();
      })}
    </>
  );
}
