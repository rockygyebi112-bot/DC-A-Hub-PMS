import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BackButton } from "@/components/ui/back-button";

export const metadata = { title: "Page not found" };

/**
 * 404. Says what happened, gives the two likely reasons, and offers the two
 * ways out a user actually wants: back to where they were, or to their own
 * dashboard ("/" routes each role to its home).
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-xl flex-col justify-center px-6 py-16">
      <p className="font-mono text-6xl font-medium leading-none tracking-tight text-muted-foreground tabular-nums">
        404
      </p>
      <h1 className="mt-6 font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl">
        This page isn’t here
      </h1>
      <p className="mt-3 max-w-[52ch] text-base text-muted-foreground">
        The link may be out of date, or the project or activity it pointed to
        has been archived. If someone sent it to you, ask them to check you
        have access.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Button render={<Link href="/" />}>
          <LayoutDashboard className="size-4" aria-hidden />
          Go to my dashboard
        </Button>
        <BackButton label="Go back" />
      </div>
    </div>
  );
}
