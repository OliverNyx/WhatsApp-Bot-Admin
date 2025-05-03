"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { signIn } from "@/lib/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  // Always redirect to dashboard after login
  const redirectUrl = '/dashboard';

  // Check URL parameters on client side
  useEffect(() => {
    // Get URL parameters safely on the client side
    const params = new URLSearchParams(window.location.search);

    const registered = params.get('registered');
    if (registered === 'true') {
      toast.success('Account created! Please check your email for verification and sign in.');
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Use our signIn function that handles both Supabase and API auth
      const result = await signIn(email, password);

      if (result.success) {
        toast.success("Login successful");
        router.push(redirectUrl);
      } else {
        // If Supabase auth fails, try the legacy API
        try {
          const response = await fetch(`${apiUrl}/api/auth/login`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify({ email, password }),
            credentials: "include"
          });

          const data = await response.json();

          if (response.ok && data.success) {
            // Store user data in localStorage
            localStorage.setItem("user", JSON.stringify(data.user));

            // Set auth cookie for middleware
            document.cookie = `auth-token=${data.token || 'legacy-token'}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;

            toast.success("Login successful");
            router.push(redirectUrl);
          } else {
            setError(result.error || data.message || "Invalid email or password");
            toast.error(result.error || data.message || "Invalid email or password");
          }
        } catch (apiError) {
          console.error("API login error:", apiError);
          setError(result.error || "Invalid email or password");
          toast.error(result.error || "Invalid email or password");
        }
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An error occurred. Please try again.");
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // For debugging only
  const createTestUser = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/auth/create-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: "admin@example.com",
          name: "Admin User",
          password: "password123",
          role: "admin"
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Test user created - use admin@example.com / password123");
      } else {
        toast.error(data.message || "Failed to create test user");
      }
    } catch (err) {
      console.error("Create test user error:", err);
      toast.error("Failed to create test user");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-primary">WhatsApp Bot</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Admin Dashboard Login
          </p>
        </div>

        <div className="rounded-lg border bg-card px-8 py-10 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-foreground"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                required
              />
            </div>

            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>

            <div className="mt-4 text-center text-sm">
              Don't have an account?{" "}
              <Link href="/signup" className="text-primary hover:underline">
                Sign up
              </Link>
            </div>

            <div className="mt-2 text-center">
              <button
                type="button"
                onClick={createTestUser}
                className="text-xs text-muted-foreground hover:text-primary hover:underline"
              >
                Create test account
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}