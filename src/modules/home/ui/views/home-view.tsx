import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BotIcon,
  CheckCircle2Icon,
  FileTextIcon,
  LockKeyholeIcon,
  MessageSquareTextIcon,
  ShieldCheckIcon,
  SparklesIcon,
  VideoIcon,
  ZapIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LandingAuthActions } from "@/modules/home/ui/components/landing-auth-actions";

const navItems = [
  { href: "#agents", label: "Agents" },
  { href: "#sessions", label: "Sessions" },
  { href: "#insights", label: "Insights" },
  { href: "#security", label: "Security" },
];

const agentCards = [
  {
    icon: BotIcon,
    title: "Custom AI agents",
    description: "Create assistants with precise instructions for each conversation.",
  },
  {
    icon: MessageSquareTextIcon,
    title: "Live participation",
    description: "Agents can join your calls and keep context while people talk.",
  },
  {
    icon: ZapIcon,
    title: "Fast setup",
    description: "Launch a focused session without rebuilding your workflow.",
  },
];

const insightCards = [
  "Automatic summaries after every completed session",
  "Searchable transcripts for decisions and follow-ups",
  "Recording access when your Stream workspace provides it",
];

export const HomeView = () => {
  return (
    <main className="min-h-svh overflow-x-hidden bg-[#fff7f7] text-[#211214]">
      <header className="sticky top-0 z-40 border-b border-red-100/80 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.svg" alt="ownTalkAI logo" width={38} height={38} priority />
            <span className="text-xl font-semibold tracking-normal">ownTalkAI</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="transition hover:text-primary">
                {item.label}
              </a>
            ))}
          </nav>
          <LandingAuthActions />
        </div>
      </header>

      <section id="home" className="relative min-h-[88svh] scroll-mt-16 overflow-hidden border-b border-red-100">
        <div className="absolute inset-0 bg-[linear-gradient(115deg,#fff7f7_0%,#ffffff_38%,#ffe4e6_100%)]" />
        <div className="absolute inset-y-8 right-[-12rem] hidden w-[64rem] rounded-l-lg border border-red-100 bg-white/70 shadow-2xl shadow-red-950/10 lg:block">
          <div className="grid h-full grid-cols-[17rem_1fr]">
            <div className="border-r border-red-100 bg-[#1c080a] p-6 text-white">
              <div className="flex items-center gap-3">
                <Image src="/logo.svg" alt="ownTalkAI mark" width={34} height={34} />
                <span className="font-semibold">ownTalkAI</span>
              </div>
              <div className="mt-10 space-y-3 text-sm">
                {["Live session", "Agents", "Transcripts", "Plans"].map((item, index) => (
                  <div
                    key={item}
                    className={`rounded-lg px-3 py-2 ${index === 0 ? "bg-white/15 text-white" : "text-white/60"}`}
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between border-b border-red-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase text-primary">Session room</p>
                  <h3 className="mt-1 text-2xl font-semibold">Product strategy sync</h3>
                </div>
                <Badge className="bg-primary/10 text-primary hover:bg-primary/10">Active</Badge>
              </div>
              <div className="mt-8 grid grid-cols-[1fr_18rem] gap-6">
                <div className="space-y-4">
                  <div className="aspect-video rounded-lg bg-[#211214] p-4 text-white shadow-xl">
                    <div className="flex h-full items-end justify-between rounded-lg border border-white/10 bg-[linear-gradient(135deg,#2d1013,#0f0708)] p-4">
                      <div>
                        <p className="text-sm text-white/60">Host</p>
                        <p className="font-medium">Harentsoa</p>
                      </div>
                      <div className="flex gap-2">
                        <span className="h-3 w-10 rounded-full bg-red-400" />
                        <span className="h-3 w-6 rounded-full bg-white/30" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {["Brief", "Decisions", "Actions"].map((item) => (
                    <div key={item} className="rounded-lg border border-red-100 bg-white p-4 shadow-sm">
                        <p className="text-xs text-muted-foreground">{item}</p>
                        <div className="mt-3 h-2 rounded-full bg-red-100" />
                        <div className="mt-2 h-2 w-2/3 rounded-full bg-red-50" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-red-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <SparklesIcon className="size-5" />
                    </div>
                    <div>
                      <p className="font-semibold">AI agent</p>
                      <p className="text-xs text-muted-foreground">Listening now</p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                    <p className="rounded-lg bg-red-50 p-3 text-foreground">
                      Capturing objections, owners, and timeline changes.
                    </p>
                    <p className="rounded-lg bg-muted p-3">Summary draft ready after the call.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative mx-auto flex min-h-[calc(88svh-4rem)] max-w-7xl items-center px-4 py-16 md:px-8">
          <div className="max-w-2xl">
            <Badge className="mb-5 bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
              New red workspace for AI conversations
            </Badge>
            <h1 className="text-5xl font-semibold tracking-normal text-balance md:text-7xl">
              ownTalkAI
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground md:text-xl">
              Run live video sessions with AI agents that listen, assist, summarize, and keep every transcript ready for follow-up.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/sign-up">
                  Create workspace
                  <ArrowRightIcon />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-red-200 bg-white/75">
                <a href="#agents">Explore flow</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="agents" className="scroll-mt-16 border-b border-red-100 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase text-primary">AI agents</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Agents that sound prepared before the session starts.</h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {agentCards.map((card) => (
              <div key={card.title} className="rounded-lg border border-red-100 bg-[#fffafa] p-6 shadow-sm">
                <card.icon className="size-7 text-primary" />
                <h3 className="mt-5 text-xl font-semibold">{card.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="sessions" className="scroll-mt-16 border-b border-red-100 bg-[#fff7f7] py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-[0.9fr_1.1fr] md:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-primary">Live workspace</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">A calmer command center for calls, rooms, and follow-up.</h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              The dashboard keeps the same routes and actions, but the interface now feels sharper, warmer, and built around the ownTalkAI red identity.
            </p>
          </div>
          <div className="rounded-lg border border-red-100 bg-white p-4 shadow-xl shadow-red-950/5">
            <div className="grid gap-3 md:grid-cols-2">
              {[
                { icon: VideoIcon, title: "Live rooms", value: "Start or join" },
                { icon: BotIcon, title: "Agent library", value: "Reusable assistants" },
                { icon: FileTextIcon, title: "Session records", value: "Transcript + summary" },
                { icon: CheckCircle2Icon, title: "Next actions", value: "Clear decisions" },
              ].map((item) => (
                <div key={item.title} className="rounded-lg border border-red-100 bg-red-50/60 p-5">
                  <item.icon className="size-6 text-primary" />
                  <p className="mt-4 font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="insights" className="scroll-mt-16 border-b border-red-100 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:items-center">
            <div className="rounded-lg border border-red-100 bg-[#211214] p-6 text-white shadow-2xl shadow-red-950/15">
              <div className="flex items-center gap-3">
                <SparklesIcon className="size-6 text-red-300" />
                <p className="font-semibold">Post-session intelligence</p>
              </div>
              <div className="mt-6 space-y-3">
                {insightCards.map((item) => (
                  <div key={item} className="flex items-start gap-3 rounded-lg bg-white/10 p-4">
                    <CheckCircle2Icon className="mt-0.5 size-5 text-red-300" />
                    <p className="text-sm text-white/80">{item}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-primary">Knowledge layer</p>
              <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Turn conversation into searchable knowledge.</h2>
              <p className="mt-5 leading-7 text-muted-foreground">
                Summaries, transcripts, recordings, and AI chat stay connected to the original session so your team can return to the exact context.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="security" className="scroll-mt-16 bg-[#1c080a] py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-[1fr_0.9fr] md:items-center md:px-8">
          <div>
            <p className="text-sm font-semibold uppercase text-red-300">Access and trust</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Designed for authenticated workspaces and public discovery.</h2>
            <p className="mt-5 leading-7 text-white/70">
              Visitors can read this page while signed out, and signed-in users can return directly to the dashboard without losing the existing app flow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-white text-[#1c080a] hover:bg-white/90">
                <Link href="/meetings">
                  Go to sessions
                  <ArrowRightIcon />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link href="/sign-up">Create account</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4">
            {[
              { icon: ShieldCheckIcon, title: "Better Auth", copy: "Session-aware access stays in place." },
              { icon: LockKeyholeIcon, title: "Billing portal", copy: "Polar subscriptions keep working as before." },
              { icon: VideoIcon, title: "Stream calls", copy: "Live video and chat remain untouched." },
            ].map((item) => (
              <div key={item.title} className="rounded-lg border border-white/10 bg-white/10 p-5">
                <item.icon className="size-6 text-red-300" />
                <h3 className="mt-4 font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-white/60">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-red-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-3">
              <Image src="/logo.svg" alt="ownTalkAI logo" width={34} height={34} />
              <span className="text-lg font-semibold tracking-normal">ownTalkAI</span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              AI-powered live conversations with agents, summaries, and transcripts.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="transition hover:text-primary">
                {item.label}
              </a>
            ))}
          </div>
          <p className="text-sm text-muted-foreground">
            Copyright 2026 ownTalkAI. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
};
