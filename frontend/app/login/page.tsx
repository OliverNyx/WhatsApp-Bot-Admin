"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { signIn } from "@/lib/auth";

// Create a client component that uses searchParams
function LoginContent() {
  const searchParams = useSearchParams();

  // Check if user just registered
  useEffect(() => {
    const registered = searchParams.get('registered');
    if (registered === 'true') {
      toast.success('Account created! Please check your email for verification and sign in.');
    }
  }, [searchParams]);

  // Get redirect URL if any
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  return { redirectUrl };
}

// Loading fallback for Suspense
function LoginFallback() {
  return <div className="animate-pulse flex flex-col items-center justify-center p-4">
    <div className="h-8 w-32 bg-secondary/40 rounded mb-4"></div>
    <div className="h-4 w-48 bg-secondary/40 rounded"></div>
  </div>;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [redirectUrl, setRedirectUrl] = useState('/dashboard');

  // Use Suspense to handle the searchParams
  useEffect(() => {
    const getSearchParams = async () => {
      try {
        const content = await new Promise<{ redirectUrl: string }>((resolve) => {
          // This is a hack to ensure the Suspense boundary works
          setTimeout(() => {
            const { redirectUrl } = (document.getElementById('login-content') as any)?.loginContent || { redirectUrl: '/dashboard' };
            resolve({ redirectUrl });
          }, 0);
        });

        setRedirectUrl(content.redirectUrl);
      } catch (error) {
        console.error('Error getting search params:', error);
      }
    };

    getSearchParams();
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
        router.push(redirectUrl); // Using the state variable from Suspense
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
            router.push(redirectUrl); // Using the state variable from Suspense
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
      {/* Hidden div to store the search params data */}
      <div id="login-content" style={{ display: 'none' }}>
        <Suspense fallback={<LoginFallback />}>
          <script
            type="application/json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                loginContent: (() => {
                  try {
                    return LoginContent();
                  } catch (e) {
                    return { redirectUrl: '/dashboard' };
                  }
                })()
              })
            }}
          />
        </Suspense>
      </div>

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