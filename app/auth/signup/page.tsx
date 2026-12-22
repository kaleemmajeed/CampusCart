
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    if (error) {
      setMessage(error.message);
    } else if (data.session) {
      setMessage("Account created successfully! You are now signed in.");
    } else {
      setMessage(
        "Account created! Please check your email and verify your account before logging in."
      );
    }

    setLoading(false);
  }

  return (
    <main
      className="min-h-screen bg-[#FAF9F6] px-5 py-8 text-[#161614]"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <header className="mx-auto flex max-w-7xl items-center justify-between border-b border-[#E4E0D8] pb-5">
        <Link
          href="/"
          className="text-3xl font-semibold tracking-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif" }}
        >
          CampusCart<span className="text-[#9B8D78]">.</span>
        </Link>

        <Link
          href="/"
          className="text-xs font-medium tracking-[0.12em] text-[#6E6B64] transition hover:text-[#161614]"
        >
          BACK TO HOME
        </Link>
      </header>

      <section className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center py-12">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 text-center">
            <p className="mb-5 text-[10px] font-semibold tracking-[0.28em] text-[#8A8174]">
              INDUS UNIVERSITY MARKETPLACE
            </p>

            <h1
              className="text-5xl font-medium tracking-tight sm:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Join CampusCart.
            </h1>

            <p className="mt-4 text-sm leading-6 text-[#6E6B64]">
              Create your account and become part of your campus marketplace.
            </p>
          </div>

          <div className="border border-[#E4E0D8] bg-white p-7 sm:p-10">
            <form onSubmit={handleSignup} className="space-y-6">
              <div>
                <label className="mb-2 block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                  FULL NAME
                </label>

                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                  UNIVERSITY EMAIL
                </label>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                  PASSWORD
                </label>

                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]"
                />

                <p className="mt-2 text-xs text-[#9B968C]">
                  Password must contain at least 6 characters.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#161614] px-5 py-4 text-[11px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#393832] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "CREATING ACCOUNT..." : "CREATE YOUR ACCOUNT"}
              </button>
            </form>

            {message && (
              <p className="mt-5 border border-[#E4E0D8] bg-[#FAF9F6] p-4 text-sm leading-6 text-[#514E47]">
                {message}
              </p>
            )}

            <div className="my-7 border-t border-[#E4E0D8]" />

            <p className="text-center text-sm text-[#6E6B64]">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-semibold text-[#161614] underline underline-offset-4 transition hover:text-[#8A8174]"
              >
                Sign In
              </Link>
            </p>
          </div>

          <p className="mt-8 text-center text-[10px] tracking-[0.15em] text-[#9B968C]">
            A MARKETPLACE BUILT FOR YOUR CAMPUS.
          </p>
        </div>
      </section>

      <footer className="border-t border-[#E4E0D8] pt-5 text-center text-[10px] tracking-[0.12em] text-[#9B968C]">
        © 2026 CAMPUSCART · INDUS UNIVERSITY
      </footer>
    </main>
  );
}
