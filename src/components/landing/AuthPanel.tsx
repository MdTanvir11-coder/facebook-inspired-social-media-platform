"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Eye, EyeOff, Globe, Loader2 } from "lucide-react";
import { useLogin, useRegister } from "@/hooks/useAuth";
import { useAppStore } from "@/lib/store";
import { ApiError } from "@/lib/api-client";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
const registerSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function AuthPanel() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const pushToast = useAppStore((s) => s.pushToast);
  const login = useLogin();
  const register = useRegister();

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onLogin = loginForm.handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      pushToast("Welcome back!", "success");
      router.push("/feed");
      router.refresh();
    } catch (err) {
      pushToast(err instanceof ApiError ? err.message : "Login failed", "error");
    }
  });

  const onRegister = registerForm.handleSubmit(async (values) => {
    try {
      await register.mutateAsync(values);
      pushToast("Account created! Welcome to SocialVerse.", "success");
      router.push("/feed");
      router.refresh();
    } catch (err) {
      pushToast(err instanceof ApiError ? err.message : "Registration failed", "error");
    }
  });

  const fillDemo = () => {
    loginForm.setValue("email", "ava@socialverse.dev");
    loginForm.setValue("password", "password123");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.1 }}
      className="glass w-full max-w-md rounded-3xl p-8 shadow-2xl"
    >
      <div className="mb-6 flex rounded-xl border border-white/10 bg-white/5 p-1">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition ${
              mode === m ? "bg-white text-slate-900 shadow" : "text-white/70 hover:text-white"
            }`}
          >
            {m === "login" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {mode === "login" ? (
          <motion.form
            key="login"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            onSubmit={onLogin}
            className="flex flex-col gap-3"
          >
            <div>
              <input
                {...loginForm.register("email")}
                placeholder="Email address"
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white placeholder-white/50 outline-none ring-sky-400 transition focus:ring-2"
              />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs text-rose-300">{loginForm.formState.errors.email.message}</p>
              )}
            </div>
            <div className="relative">
              <input
                {...loginForm.register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 pr-11 text-white placeholder-white/50 outline-none ring-sky-400 transition focus:ring-2"
              />
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-3.5 text-white/60">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-rose-300">{loginForm.formState.errors.password.message}</p>
              )}
            </div>
            <button type="button" onClick={fillDemo} className="self-end text-xs text-sky-300 hover:underline">
              Use demo account
            </button>
            <button
              disabled={login.isPending}
              type="submit"
              className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-sky-400 py-3 font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {login.isPending && <Loader2 size={16} className="animate-spin" />}
              Sign In
            </button>
            <p className="text-center text-xs text-white/50 hover:text-white/80">
              <span className="cursor-pointer underline">Forgot password?</span>
            </p>
          </motion.form>
        ) : (
          <motion.form
            key="register"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            onSubmit={onRegister}
            className="flex flex-col gap-3"
          >
            <div>
              <input
                {...registerForm.register("name")}
                placeholder="Full name"
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white placeholder-white/50 outline-none ring-sky-400 transition focus:ring-2"
              />
              {registerForm.formState.errors.name && (
                <p className="mt-1 text-xs text-rose-300">{registerForm.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <input
                {...registerForm.register("email")}
                placeholder="Email address"
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white placeholder-white/50 outline-none ring-sky-400 transition focus:ring-2"
              />
              {registerForm.formState.errors.email && (
                <p className="mt-1 text-xs text-rose-300">{registerForm.formState.errors.email.message}</p>
              )}
            </div>
            <div>
              <input
                {...registerForm.register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Password (min 6 characters)"
                className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-white placeholder-white/50 outline-none ring-sky-400 transition focus:ring-2"
              />
              {registerForm.formState.errors.password && (
                <p className="mt-1 text-xs text-rose-300">{registerForm.formState.errors.password.message}</p>
              )}
            </div>
            <button
              disabled={register.isPending}
              type="submit"
              className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-sky-400 py-3 font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {register.isPending && <Loader2 size={16} className="animate-spin" />}
              Create Account
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="my-5 flex items-center gap-3 text-xs text-white/40">
        <div className="h-px flex-1 bg-white/15" />
        OR CONTINUE WITH
        <div className="h-px flex-1 bg-white/15" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => pushToast("Google login requires OAuth credentials for this environment.", "info")}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <Globe size={16} /> Google
        </button>
        <button
          onClick={() => pushToast("Facebook login requires OAuth credentials for this environment.", "info")}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          <Globe size={16} /> Facebook
        </button>
      </div>
      <p className="mt-5 text-center text-[11px] leading-relaxed text-white/40">
        Two-factor auth, sessions & privacy controls available after sign in inside Settings → Security.
      </p>
    </motion.div>
  );
}
