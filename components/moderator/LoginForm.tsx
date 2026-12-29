"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/lib/actions/auth";
import { initialFormState } from "@/lib/forms";

type LoginFormProps = {
  nextPath: string;
  disabled?: boolean;
};

export default function LoginForm({ nextPath, disabled = false }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, initialFormState);
  // Controlled supaya isian tidak hilang saat React mereset form setelah
  // percobaan login gagal (password salah / validasi).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form action={formAction} className="mt-6 space-y-4" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      <div>
        <label htmlFor="login-email" className="field-label">
          Email moderator
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          autoFocus
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="moderator@pelerun.club"
          className="field"
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email ? (
          <p className="mt-1.5 text-xs font-medium text-red-700">{state.fieldErrors.email}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="login-password" className="field-label">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Masukkan password"
          className="field"
          aria-invalid={Boolean(state.fieldErrors?.password)}
        />
        {state.fieldErrors?.password ? (
          <p className="mt-1.5 text-xs font-medium text-red-700">
            {state.fieldErrors.password}
          </p>
        ) : null}
      </div>

      {state.status === "error" && state.message ? (
        <p
          role="alert"
          className="rounded-xl border-2 border-red-700/30 bg-red-50 px-3.5 py-3 text-sm font-medium leading-relaxed text-red-800"
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={disabled || pending}
        className="btn btn-primary min-h-12 w-full text-base"
      >
        {pending ? "Memeriksa..." : "Masuk ke panel"}
        {!pending ? <span aria-hidden="true">→</span> : null}
      </button>
    </form>
  );
}
