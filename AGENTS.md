# AGENTS.md — chaiwithmobile.ai Context & Guidelines

## Project Overview
**chaiwithmobile.ai** is an interactive AI chat platform built to help developers learn mobile development (React Native, Expo, iOS/Android native builds, EAS, Reanimated, gesture handling, and mobile system design).

## Architecture & Tech Stack
- **Framework**: Next.js 16 (App Router), React 19
- **Authentication**: Clerk (`@clerk/nextjs`)
- **Database & ORM**: PostgreSQL via Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Styling**: Tailwind CSS v4, CSS Variables, `tw-animate-css`
- **UI Components**: Radix UI / Shadcn primitives, Lucide Icons (`lucide-react`)
- **AI Integrations**: Vercel AI SDK (`ai`, `@ai-sdk/react`, `@ai-sdk/google`)
- **Code & Markdown Rendering**: `streamdown`

## Design System & Aesthetic Guidelines (from DESIGN.md)
1. **Palette**:
   - Primary Canvas: Pure White (`#ffffff`), Surface Dark (`#171717`).
   - Primary Ink & Text: Near-black ink (`#171717`), muted body text (`#60646c`).
   - Action CTAs: Pure Black (`#000000`) fill, white text, 8px radius (`rounded-md`). Pure black CTAs give a sleek, quietly confident developer tool aesthetic.
   - Text Link Accent: `#0d74ce` reserved strictly for inline copy text links, never on CTAs.
2. **Typography**:
   - Sans: Inter for display (font-weight 600, negative letter-spacing) and body (font-weight 400).
   - Code: `JetBrains Mono` or `Fira Code` for all code snippets, parameters, and code blocks.
3. **Geometry & Shapes**:
   - CTAs and Inputs: `rounded-md` (8px).
   - Cards and Code Blocks: `rounded-lg` (12px).
   - Mockups / Containers: `rounded-xl` (16px).
   - Full Pill (`rounded-full`): Reserved strictly for badges/pills, never for CTAs.

## Key Project Paths
- `app/(root)`: Main chat application layout and routes.
- `app/(auth)`: Auth pages for Clerk sign-in and sign-up.
- `app/api/chats`: REST endpoints for Chat List CRUD operations.
- `components/sidebar.tsx`: Responsive sidebar with brand logo, chat list history, and voice switcher.
- `components/chat-interface.tsx`: Interactive chat UI shell (message feed, quick prompts, input bar).
- `lib/prisma.ts`: Prisma Client connection instance.
- `prisma/schema.prisma`: Data models for `Chat` and `Message`.

## Installed Skills & Capabilities
- `clerk`: Auth setup, router, Next.js auth patterns.
- `prisma-client-api` & `prisma-upgrade-v7`: Prisma ORM queries & v7 configuration.
- `tailwind-4-docs`: Tailwind CSS v4 reference & usage guidelines.
- `shadcn`: UI primitives and design components.
- `web-design-guidelines`: UI/UX standards & visual polish.

<!-- BEGIN:nextjs-agent-rules -->
# Next.js Notice
Next.js 16 is in use. Heed deprecation notices and verify App Router API compatibility.
<!-- END:nextjs-agent-rules -->
