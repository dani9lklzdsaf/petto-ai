"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import GlassButton from "@/components/ui/GlassButton";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }

      // Auto sign-in after registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      setLoading(false);

      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/onboarding");
      }
    } catch {
      setLoading(false);
      setError("Network error. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.03)_0%,transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm"
      >
        <div className="text-center mb-10">
          <Link href="/">
            <p className="font-heading italic text-2xl text-white">Petto</p>
          </Link>
          <p className="text-sm text-white/40 font-body mt-1">
            Create your account
          </p>
        </div>

        <GlassCard strong rounded="2xl" className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="liquid-glass rounded-xl px-4 py-3">
                <p className="text-sm text-white/60 font-body">{error}</p>
              </div>
            )}

            <div>
              <label className="label-text block mb-2">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-body placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="label-text block mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-sm text-white font-body placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="label-text block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 pr-10 text-sm text-white font-body placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
                  placeholder="Min. 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <GlassButton
              variant="white"
              size="lg"
              type="submit"
              disabled={loading}
              className="w-full justify-center"
              icon={!loading ? <ArrowUpRight size={16} /> : undefined}
            >
              {loading ? "Creating account..." : "Create account"}
            </GlassButton>
          </form>

          <p className="text-center text-xs text-white/30 font-body mt-6">
            Already have an account?{" "}
            <Link href="/auth/signin" className="text-white/60 hover:text-white transition-colors">
              Sign in
            </Link>
          </p>

          <p className="text-center text-xs text-white/20 font-body mt-4 leading-relaxed">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-2">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
