
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setMessage(error.message);
      setLoading(false);
      return;
    }

    router.push("/Seller");
    router.refresh();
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

      <section className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center py-14">
        <div className="w-full max-w-[460px]">
          <div className="mb-8 text-center">
            <p className="mb-5 text-[10px] font-semibold tracking-[0.28em] text-[#8A8174]">
              INDUS UNIVERSITY MARKETPLACE
            </p>

            <h1
              className="text-5xl font-medium tracking-tight sm:text-6xl"
              style={{ fontFamily: "'Cormorant Garamond', serif" }}
            >
              Welcome Back.
            </h1>

            <p className="mt-4 text-sm leading-6 text-[#6E6B64]">
              Sign in to access your account and manage your marketplace
              activity.
            </p>
          </div>

          <div className="border border-[#E4E0D8] bg-white p-7 sm:p-10">
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="mb-2 block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                  EMAIL ADDRESS
                </label>

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3.5 text-sm text-[#161614] outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold tracking-[0.12em] text-[#6E6B64]">
                  PASSWORD
                </label>

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-[#E4E0D8] bg-[#FAF9F6] px-4 py-3.5 text-sm text-[#161614] outline-none transition placeholder:text-[#A5A097] focus:border-[#161614]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#161614] px-5 py-4 text-[11px] font-semibold tracking-[0.18em] text-white transition hover:bg-[#393832] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "SIGNING IN..." : "SIGN IN TO YOUR ACCOUNT"}
              </button>
            </form>

            {message && (
              <p className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {message}
              </p>
            )}

            <div className="my-7 border-t border-[#E4E0D8]" />

            <p className="text-center text-sm text-[#6E6B64]">
              New to CampusCart?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-[#161614] underline underline-offset-4 transition hover:text-[#8A8174]"
              >
                Create an account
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
