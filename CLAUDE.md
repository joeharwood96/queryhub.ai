# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 application with TypeScript, using the App Router pattern. The project integrates Clerk for authentication, shadcn/ui for components, and Tailwind CSS v4 for styling.

## Development Commands

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build production bundle with Turbopack
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

### Authentication
- Uses Clerk for authentication with `@clerk/nextjs`
- Clerk middleware configured in `middleware.ts` to protect routes
- Authentication components (`SignInButton`, `SignUpButton`, `UserButton`) integrated in `app/layout.tsx`

### UI Components
- Built with shadcn/ui component system
- Component configuration in `components.json` using "new-york" style
- Base components in `components/ui/` directory
- Uses Radix UI primitives and class-variance-authority for variants
- Utility function `cn()` in `lib/utils.ts` for className merging with `clsx` and `tailwind-merge`

### Styling
- Tailwind CSS v4 with PostCSS configuration
- Custom CSS variables enabled for theming
- Geist fonts (sans and mono) configured in layout
- Path aliases configured: `@/` maps to project root

### File Structure
- `app/` - Next.js App Router pages and layouts
- `components/` - Reusable UI components
- `lib/` - Utility functions and shared logic
- `middleware.ts` - Clerk authentication middleware
- `public/` - Static assets

## TypeScript Configuration

- Target: ES2017
- Strict mode enabled
- Path mapping: `@/*` resolves to project root
- Includes Next.js plugin for enhanced TypeScript support