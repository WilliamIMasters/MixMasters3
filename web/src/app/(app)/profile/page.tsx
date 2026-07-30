"use client";

import { LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="flex max-w-sm flex-col gap-6">
      <h1 className="text-2xl font-semibold">My profile</h1>

      <Card>
        <CardContent className="flex items-center gap-3">
          {user?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element -- remote/user-supplied avatar, not a build-time-known static asset
            <img src={user.avatar_url} alt="" className="size-12 shrink-0 rounded-full object-cover" />
          ) : (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <User className="size-6" aria-hidden="true" />
            </span>
          )}
          <div className="flex flex-col">
            <span className="font-medium">{user?.username}</span>
            <span className="text-sm text-muted-foreground">{user?.email}</span>
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" onClick={handleLogout}>
        <LogOut data-icon="inline-start" aria-hidden="true" />
        Log out
      </Button>
    </div>
  );
}
