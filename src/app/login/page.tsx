"use client";

import { useEffect, useState } from "react";

import { Datatype } from "next/font/google";

import { useRouter } from "next/navigation";
import { createClient } from "@/src/lib/supabase/client";
import { AuthShell } from "@/src/components/AuthShell";
import { RoleToggle } from "@/src/components/RoleToggle";
import Link from "next/link";
import { SubmitButton } from "@/src/components/SubmitButton";

export default function Login() {
  return (
    <AuthShell hero>
      <p className="text-xs tracking-[0.25em] text-stone-500">WELCOME BACK</p>
      <h2 className="font-display mt-2 text-4xl">Sign in to your workspace.</h2>
      <p className="mt-2 text-stone-600">
        Your projects are right where you left them.
      </p>

      <div className="w-full  p-4 mb-4 ">
        <Form />
      </div>
      <p className="mt-6 text-center text-xs text-stone-500">
        By continuing, you agree to our{" "}
        <Link href="/terms" className="underline">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline">
          Privacy Policy
        </Link>
        .
      </p>
    </AuthShell>
  );
}

function Form() {
  const [signUp, setSignUp] = useState(false);

  return (
    <div>
      {!signUp ? <Signin /> : <SignUp setSignUp={setSignUp} />}

      <p className="text-center text-sm text-stone-600">
        New to Procuremend?{" "}
        <a
          className="font-semibold text-accent hover:underline"
          onClick={() => setSignUp(true)}>
          Create an account
        </a>
      </p>
    </div>
  );
}

function Signin() {
  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  const [isInvalid, setIsInvalid] = useState(false);
  const [viewPass, setViewPass] = useState(false);

  const router = useRouter();

  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSignup(e: React.ChangeEvent<HTMLInputElement>) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      return;
    }

    console.log("User added", data.user);
  }

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError(error.message);
      return;
    }

    const userId = data.user.id;

    const { data: contractor } = await supabase
      .from("contractor_table")
      .select("contractor_id")
      .eq("auth_user_id", userId)
      .maybeSingle();

    if (contractor) return router.push("/contractor");

    const { data: developer } = await supabase
      .from("developer_table")
      .select("developer_id")
      .eq("auth_user_id", userId)
      .maybeSingle();

    if (developer) return router.push("/developer");

    setError("No profile found for this account.");
    console.log("Login successful:", data.user);
  }

  const field =
    "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

  return (
    <form onSubmit={handleLogin} className="flex-col gap-4 flex space-y-4">
      {/* Username */}
      <div className="flex flex-col gap-1">
        Email
        <input
          className={field}
          type="text"
          placeholder="Username"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setEmail(e.target.value);
            setIsInvalid(false);
          }}
        />
      </div>

      {/* Password */}
      <label className="flex flex-col gap-1">
        Password
        <span className="relative">
          <input
            className={field}
            type={viewPass ? "text" : "password"}
            placeholder="Password"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setPassword(e.target.value);
              setIsInvalid(false);
            }}
          />
          <button
            type="button"
            onClick={() => setViewPass(!viewPass)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 cursor-pointer text-xs">
            {viewPass ? "Hide" : "Show"}
          </button>
        </span>
      </label>

      {/* Error */}
      {isInvalid && (
        <p className="text-red-400 text-xs">
          Username or Password does not match
        </p>
      )}

      {/* Login button */}
      <SubmitButton
        type="submit"
        className="bg-[#2E7D52] text-sm flex w-full py-2.5 rounded-lg justify-center text-white cursor-pointer hover:bg-[#2c6446] transition-all">
        Sign in
      </SubmitButton>
      <div className="flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-300" />
        or
        <span className="h-px flex-1 bg-stone-300" />
      </div>
    </form>
  );
}

export function SignUp({ setSignUp }: { setSignUp: any }) {
  const field =
    "mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";
  return (
    <form className="mt-8 space-y-4">
      <RoleToggle />
      <label className="block text-sm font-medium">
        Full name
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="block text-sm font-medium">
        Work email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className={field}
        />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          minLength={8}
          required
          autoComplete="new-password"
          className={field}
        />
      </label>
      <label className="block text-sm font-medium">
        Confirm password
        <input
          name="confirm"
          type="password"
          minLength={8}
          required
          autoComplete="new-password"
          className={field}
        />
      </label>
      <SubmitButton className="w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>
      <p className="text-center text-sm text-stone-600">
        Already have an account?{" "}
        <a
          className="font-semibold text-accent hover:underline"
          onClick={() => setSignUp(false)}>
          Sign in
        </a>
      </p>
    </form>
  );
}
