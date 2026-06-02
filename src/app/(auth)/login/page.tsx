"use client";

import { Suspense, useState } from "react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

function LoginPanel() {
  const router = useRouter();
  const next = useSearchParams().get("next") ?? "/dashboard";
  const [loading, setLoading] = useState(false);

  async function signIn(formData: FormData) {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    router.push(next as Route);
  }

  async function googleLogin() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/dashboard` },
    });
  }

  function guestMode() {
    document.cookie = "treksplit_guest=1; path=/; max-age=2592000; samesite=lax";
    router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[linear-gradient(135deg,#ecfeff,#f8fafc_50%,#fff7ed)] p-4 dark:bg-[linear-gradient(135deg,#020617,#0f172a)]">
      <Card className="glass w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Sign in to sync trips, receipts, settlements, and team activity.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={signIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
            <Button disabled={loading} className="w-full">
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <Button onClick={googleLogin} variant="outline" className="w-full">
            Continue with Google
          </Button>
          <Button onClick={guestMode} variant="ghost" className="w-full">
            Continue as guest
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPanel />
    </Suspense>
  );
}
