"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, LogOutIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { authClient } from "@/lib/auth-client";

export const LandingAuthActions = () => {
  const router = useRouter();
  const { data, isPending } = authClient.useSession();

  const user = data?.user;
  const displayName = user?.name || user?.email || "User";

  const onSignOut = () => {
    authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.refresh();
        },
      },
    });
  };

  if (isPending) {
    return (
      <div className="flex items-center gap-2" aria-hidden="true">
        <div className="hidden h-8 w-16 animate-pulse rounded-md bg-red-100 sm:block" />
        <div className="h-8 w-24 animate-pulse rounded-md bg-primary/15" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2">
        {user.image ? (
          <Avatar className="size-8 border border-red-100 bg-white sm:size-9">
            <AvatarImage src={user.image} alt={`${displayName} avatar`} />
            <AvatarFallback>{displayName.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        ) : (
          <GeneratedAvatar
            seed={displayName}
            variant="initials"
            className="size-8 border border-red-100 bg-white sm:size-9"
          />
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-red-200 bg-white/75 px-2 hover:bg-red-50 sm:px-3"
          onClick={onSignOut}
          aria-label="Sign out"
        >
          <LogOutIcon />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
        <Button asChild size="sm" className="px-2 sm:px-3">
          <Link href="/meetings" aria-label="Dashboard">
            <span className="hidden sm:inline">Dashboard</span>
            <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
        <Link href="/sign-in">Sign in</Link>
      </Button>
      <Button asChild size="sm">
        <Link href="/meetings">
          Dashboard
          <ArrowRightIcon />
        </Link>
      </Button>
    </div>
  );
};
