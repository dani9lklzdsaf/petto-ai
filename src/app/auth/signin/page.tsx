"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import GlassButton from "@/components/ui/GlassButton";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError(result.error);
    } else {
      router.push("/dashboard");
    }
  };

  const handleGoogle = () => {
    signIn("google", { callbackUrl: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-6">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.03)_0%,transparent_60%)]" />

      <motion.div
        initial={{ opacity: 0, y: 24, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <Link href="/">
            <p className="font-heading italic text-2xl text-white">Petto</p>
          </Link>
          <p className="text-sm text-white/40 font-body mt-1">
            Sign in to your account
          </p>
        </div>

        <GlassCard strong rounded="2xl" className="p-8">
          {/* Google */}
          <button
            onClick={handleGoogle}
            className="w-full liquid-glass rounded-full py-3 text-sm font-body text-white/80 hover:bg-white/[0.04] transition-colors duration-200 flex items-center justify-center gap-2 mb-6"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M15.68 8.18c0-.57-.05-1.11-.14-1.64H8v3.1h4.3a3.68 3.68 0 0 1-1.6 2.42v2h2.58c1.51-1.39 2.4-3.44 2.4-5.88Z" fill="white" fillOpacity="0.8"/>
              <path d="M8 16c2.16 0 3.97-.71 5.3-1.94l-2.58-2c-.72.48-1.63.76-2.72.76-2.09 0-3.86-1.41-4.49-3.31H.84v2.07A8 8 0 0 0 8 16Z" fill="white" fillOpacity="0.6"/>
              <path d="M3.51 9.51A4.8 4.8 0 0 1 3.26 8c0-.53.09-1.04.25-1.51V4.42H.84A8 8 0 0 0 0 8c0 1.29.31 2.51.84 3.58l2.67-2.07Z" fill="white" fillOpacity="0.4"/>
              <path d="M8 3.18c1.18 0 2.23.4 3.06 1.2l2.3-2.3A8 8 0 0 0 8 0 8 8 0 0 0 .84 4.42l2.67 2.07C4.14 4.59 5.91 3.18 8 3.18Z" fill="white" fillOpacity="0.5"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-white/[0.06]" />
            <span className="text-xs text-white/25 font-body">or</span>
            <div className="flex-1 h-px bg-white/[0.06]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="liquid-glass rounded-xl px-4 py-3">
                <p className="text-sm text-white/60 font-body">{error}</p>
              </div>
            )}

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
                  autoComplete="current-password"
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 pr-10 text-sm text-white font-body placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
                  placeholder="••••••••"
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
              {loading ? "Signing in..." : "Sign in"}
            </GlassButton>
          </form>

          <p className="text-center text-xs text-white/30 font-body mt-6">
            No account?{" "}
            <Link href="/auth/signup" className="text-white/60 hover:text-white transition-colors">
              Create one
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
