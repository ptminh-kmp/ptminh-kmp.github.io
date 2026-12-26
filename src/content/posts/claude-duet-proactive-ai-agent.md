---
lang: en
title: "Claude Duet: The Proactive Agent That Works While You're Away"
description: "Anthropic's Claude Duet is a standalone, proactive agent for work — it checks your email and calendar, sends a morning brief, and keeps working while you're away. Here's what it is, how it differs from Claude, and how to get it."
published: 2026-12-26
category: AI
tags: ["Claude", "Anthropic", "AI Agents", "Claude Duet", "Productivity", "AI Assistant"]
author: minhpt
mermaid: true

---

*Most AI assistants wait for you to open a chat and ask a question. Claude Duet is Anthropic's bet that the next step is the other direction: an agent that comes to you first, with the brief, the flag, and the draft already done.*

## What is Claude Duet?

**Claude Duet** is a proactive AI agent for work, available as a standalone app on **iOS, Android, Mac, and the web** (`claude.ai/duet`).

It checks connected tools like your email and calendar throughout the day and picks up tasks **without waiting to be asked**. It might propose a time for your next client call, build a slide deck you've been putting off, or prototype a website update from a meeting transcript — and it can tee up drafts in the apps you use while you stay in control of what gets sent.

It runs on **Claude Opus 5.5** by default — Anthropic's strongest daily driver for knowledge work and computer use — and uses the same **memory, skills, plugins, and connected apps** already in your Claude account, so it has context from the very first message.

## A day with Claude Duet

```mermaid
flowchart LR
  M[8:30 Morning brief] --> A[11:05 Works while you are away]
  A --> P[13:50 Flags what needs you]
  P --> D[16:10 Turns ideas into drafts]
```

- **8:30 AM — Start each day a step ahead.** A morning brief with priorities, quick decisions, and prep for each meeting: the pre-read, the latest from Slack, and who's in the room. It flags what's urgent and knows what can wait.
- **11:05 AM — Keep work moving while you're away.** In meetings or away from your desk, Claude works through the pile-up: finding transcripts, doing deep research, updating docs.
- **1:50 PM — Know what needs you, and when.** It tells you what's time-sensitive across the chats and channels you're in — even when you weren't tagged — and reminds you about a promise you didn't get to, drafting it ready for review.
- **4:10 PM — Turn ideas into a first draft.** Talk through your goals and it breaks them into tasks; it can create whiteboards, model financials in a spreadsheet, or prototype a new site.

## How it's different from Claude

| | Claude Duet | Claude |
|---|---|---|
| **Best for** | Keeping your day and work moving | Thinking hard about one thing, right now |
| **How it starts** | Claude proactively comes to you with briefs, follow-ups, and updates | You bring a task to Claude and work through it together |
| **How it's organized** | Channels for running conversations Claude keeps organized | Chats and projects for focused, deep work |
| **What's the same** | Both use the same memory, skills, plugins, and artifacts | Both use the same memory, skills, plugins, and artifacts |

## What it can do

```mermaid
flowchart LR
  T[Email calendar chat files] --> D[Claude Duet]
  B[Cloud computer and browser] --> D
  C[Memory skills plugins] --> D
  D --> O[Drafts docs slides prototypes]
  D --> G[Approval before sensitive actions]
```

- **Its own computer in the cloud.** Claude Duet works on a cloud browser/computer while you're away. With your permission it can switch to your Chrome and navigate sites you're signed into.
- **Connectors and plugins.** Over 15,000 connectors and plugins in the Claude Marketplace; for sites without a connector it can use its own remote browser. You can opt into computer use on the Mac, or give it read-only access to files you pick.
- **Channels.** Every work stream stays in its own place, so conversations don't get buried in one thread.
- **Persistent memory.** Give feedback like you would to a colleague — Claude remembers it and applies it to the next artifact.
- **Tasks tab.** Active, saved, and past tasks live in one place — a shared to-do list between you and Claude where you can steer the work.

## Control and safeguards

Handing over sensitive work doesn't have to mean giving up control:

- **Approve before important actions.** Claude Duet is designed to check with you before actions like sending a sensitive message or making a payment. (There are times it won't always ask — for example when it runs a task you've scheduled.)
- **Set your own rules once.** Tell Claude what it can do without asking; it's still designed to check before higher-risk actions.
- **See what it's doing.** Watch its browser, step in and take over at any point, then hand it back.
- **A separate safety classifier** checks that an important action is in line with what you asked for — the same safeguard behind Claude and Claude Code.
- **Your memory is yours to manage** — delete history, reset what it remembers, and it asks before learning your writing style.

## What changed since the research preview

After the research preview, Anthropic says it improved four things:

1. **Finishes more of the work** — instead of a list of steps, it completes more itself and hands back for review.
2. **Interrupts you less** — it now asks about a third less often before starting email, calendar, and document work, and includes a recommendation when it needs a decision.
3. **Deeper coordination across Claude products** — you can start a project or a Claude Code session from the app; Duet can message your Claude Code sessions and projects without a permission card each time (with Auto mode checking each one).
4. **More visibility** — watch the browser, take over, a Tasks tab, and sign-in through 1Password in eligible countries (a built-in password manager is planned).

## Availability

- Included with **Pro, Max, Ultra, and Team** plans, using your plan's limits (complex tasks can use more than a typical conversation).
- **iOS, Android, Mac, and the web** at `claude.ai/duet`.
- Available in more than 150 countries — **except** the EEA, the UK, and Switzerland, where support is still being added.
- Enterprises can request **private beta** access through Anthropic's sales team.

## My take

The interesting shift here isn't the model — it's the **direction of the conversation**. Claude waits for a prompt; Duet has a standing mandate: watch, prepare, draft, then report back. That's closer to a chief of staff than a chatbot, and it's the same "ambient agent" pattern most of the industry is converging toward.

Two details stand out to me:

1. **The approval model is the product.** The difference between a useful agent and a liability is what it does *without* asking. Anthropic's answer — a standing-rules system plus a separate classifier before risky actions — is the part worth studying.
2. **It's not trying to replace Claude.** Duet is for moving the day along; Claude is for thinking hard with you. The separation (channels vs chats, proactive vs reactive) is a cleaner framing than shoving everything into one surface.

Caveats: it's an Anthropic-ecosystem play (your connectors, memory, and plan limits are Claude's), the EEA/UK/Switzerland gap means not everyone can try it, and "proactive at work" is exactly the kind of thing that's delightful when the approval model is right and annoying when it isn't.

**Product page:** [claude.com/product/claude-duet](https://claude.com/product/claude-duet)
**Announcement:** [Work has a new rhythm with Claude Duet](https://claude.com/resources/articles/claude-duet-waitlist-lifted)
