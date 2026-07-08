# React FastAPI Frontend Base Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal React frontend starter with Vite, TypeScript, React Router 7, Tailwind CSS 4, shadcn/ui, React Hook Form, Sonner, and FastAPI-ready environment configuration.

**Architecture:** Start from the standard Vite React TypeScript scaffold, then layer in routing, styling, UI utilities, and a single starter page that proves the chosen stack works together. Keep the structure intentionally small so future features can be added without early over-abstraction.

**Tech Stack:** Vite, React 18+, TypeScript, React Router 7, Tailwind CSS 4, Radix UI, shadcn/ui, React Hook Form, Sonner

## Global Constraints

Use Vite with the React and TypeScript template.
Use React Router 7 in a minimal declarative configuration.
Use Tailwind CSS 4 through a single global stylesheet.
Install only the minimal shadcn/ui base needed for the starter page.
Demonstrate React Hook Form and Sonner on the initial route.
Expose backend configuration through `VITE_API_URL` and `.env.example`.

---

### Task 1: Scaffold the project and install core dependencies

**Files:**
- Create: `package.json`
- Create: `package-lock.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.app.json`
- Create: `tsconfig.node.json`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`

**Interfaces:**
- Consumes: none
- Produces: a runnable Vite React TypeScript application with npm scripts and installed dependencies

- [ ] **Step 1: Scaffold the base app**

```bash
npm create vite@latest . -- --template react-ts
```

- [ ] **Step 2: Install runtime dependencies**

```bash
npm install react-router-dom react-hook-form sonner clsx tailwind-merge class-variance-authority lucide-react
```

- [ ] **Step 3: Install UI and styling dependencies**

```bash
npm install tailwindcss @tailwindcss/vite @radix-ui/react-slot
```

- [ ] **Step 4: Run the starter build**

```bash
npm run build
```

Expected: Vite production build completes successfully.

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "chore: scaffold vite react app"
```

### Task 2: Configure routing, styling, and shared utilities

**Files:**
- Modify: `src/main.tsx`
- Modify: `src/App.tsx`
- Modify: `src/index.css`
- Create: `src/lib/utils.ts`
- Create: `src/lib/env.ts`
- Create: `.env.example`

**Interfaces:**
- Consumes: the Vite scaffold from Task 1
- Produces: `getApiBaseUrl(): string`, `cn(...inputs): string`, and root app wiring for router and toaster

- [ ] **Step 1: Replace the default app shell with routed app wiring**

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster richColors position="top-right" />
    </BrowserRouter>
  </StrictMode>,
);
```

- [ ] **Step 2: Replace the default component with route composition**

```tsx
import { Route, Routes } from "react-router-dom";
import { HomePage } from "./routes/home-page";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
```

- [ ] **Step 3: Add utility helpers**

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

```ts
const FALLBACK_API_URL = "http://localhost:8000";

export function getApiBaseUrl(): string {
  return import.meta.env.VITE_API_URL?.trim() || FALLBACK_API_URL;
}
```

- [ ] **Step 4: Add environment example**

```dotenv
VITE_API_URL=http://localhost:8000
```

- [ ] **Step 5: Define Tailwind CSS 4 globals**

```css
@import "tailwindcss";

:root {
  color-scheme: light;
}

body {
  min-height: 100vh;
  background:
    radial-gradient(circle at top, #f7ead9, transparent 40%),
    linear-gradient(180deg, #fffaf4 0%, #f5efe7 100%);
  color: #1f1a17;
}

#root {
  min-height: 100vh;
}
```

- [ ] **Step 6: Run the build again**

```bash
npm run build
```

Expected: build succeeds with router and shared utility wiring.

### Task 3: Add shadcn/ui base components and the starter page

**Files:**
- Create: `components.json`
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/card.tsx`
- Create: `src/routes/home-page.tsx`
- Modify: `vite.config.ts`
- Modify: `tsconfig.app.json`

**Interfaces:**
- Consumes: `cn(...inputs)` from `src/lib/utils.ts` and `getApiBaseUrl(): string` from `src/lib/env.ts`
- Produces: reusable `Button` and `Card` components plus `HomePage`

- [ ] **Step 1: Add path aliases required by shadcn/ui**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

- [ ] **Step 2: Add minimal shadcn configuration**

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

- [ ] **Step 3: Add minimal UI components**

```tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-stone-900 text-stone-50 hover:bg-stone-800",
        outline: "border border-stone-300 bg-white hover:bg-stone-100",
      },
      size: {
        default: "h-10 px-4 py-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-stone-200 bg-white/90 shadow-sm", className)}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Add the starter route**

```tsx
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getApiBaseUrl } from "@/lib/env";

type StarterFormValues = {
  storeName: string;
};

export function HomePage() {
  const apiBaseUrl = getApiBaseUrl();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<StarterFormValues>({
      defaultValues: {
        storeName: "",
      },
    });

  const onSubmit = handleSubmit(async (values) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    toast.success(`Listo para codear ${values.storeName || "tu bodega"}`, {
      description: `Backend esperado en ${apiBaseUrl}`,
    });
    reset();
  });

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-xl p-8">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-stone-500">
            BodegaFrontend
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-stone-950">
            Base lista para React + FastAPI
          </h1>
          <p className="text-base text-stone-600">
            Frontend minimo con router, formulario, notificaciones y UI base.
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-stone-700" htmlFor="storeName">
              Nombre de la bodega
            </label>
            <input
              id="storeName"
              className="flex h-10 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none ring-offset-white placeholder:text-stone-400 focus-visible:ring-2 focus-visible:ring-stone-400"
              placeholder="Mi Bodega"
              {...register("storeName", {
                required: "Ingresa un nombre para probar el formulario.",
              })}
            />
            {errors.storeName ? (
              <p className="text-sm text-red-600">{errors.storeName.message}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-stone-500">API base: {apiBaseUrl}</p>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? "Probando..." : "Probar stack"}
            </Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
```

- [ ] **Step 5: Run the final build**

```bash
npm run build
```

Expected: build succeeds with the starter route, styling, and UI components.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add frontend starter stack"
```
