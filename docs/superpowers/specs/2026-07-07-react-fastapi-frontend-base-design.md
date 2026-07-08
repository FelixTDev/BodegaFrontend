# React FastAPI Frontend Base Design

## Goal

Bootstrap a minimal frontend foundation for a React application that uses Vite, TypeScript, React Router 7, Tailwind CSS 4, shadcn/ui with Radix UI primitives, React Hook Form, and Sonner, while leaving a clean integration point for a future FastAPI backend.

## Scope

This setup covers project scaffolding, dependency installation, base configuration, a minimal route structure, one starter page, shared styling, UI plumbing, and environment configuration for backend connectivity.

## Architecture

The app will use Vite as the build tool and React Router in declarative mode for a simple route tree. The initial file structure stays intentionally small: route files for navigation, a shared `lib` folder for utilities and environment access, and a `components` folder for reusable UI building blocks introduced by shadcn/ui.

Tailwind CSS 4 will provide styling through a single global stylesheet. Sonner will be mounted once at the application root. Form behavior will be demonstrated on the starter page with React Hook Form. FastAPI integration will not include live API calls yet; instead, the app will expose a typed helper for `VITE_API_URL` so later HTTP code has a stable entry point.

## Key Decisions

### Scaffolding approach

Use `npm create vite@latest` with the React and TypeScript template. This keeps the initial project standard and easy to maintain.

### Routing

Use React Router 7 with `BrowserRouter`, `Routes`, and `Route` for a minimal setup. Data routers are unnecessary at this stage.

### Styling and UI

Configure Tailwind CSS 4 and initialize shadcn/ui with a minimal base so Radix-backed components can be added consistently. Include one starter button and card-style composition rather than installing a large surface area of components upfront.

### Forms and notifications

Install React Hook Form and Sonner immediately, and demonstrate both in the starter page so the stack is verified end-to-end from the first commit.

### Backend boundary

Expose `VITE_API_URL` via a small helper module and provide `.env.example`. This keeps the frontend ready for a FastAPI backend without inventing API abstractions before they are needed.

## File Structure

- `index.html`: Vite entry document
- `package.json`: scripts and dependencies
- `src/main.tsx`: root render with router and toaster
- `src/App.tsx`: root route composition
- `src/routes/home-page.tsx`: starter page using form and toast
- `src/components/ui/*`: shadcn/ui base components added during setup
- `src/lib/utils.ts`: class name utility expected by shadcn/ui
- `src/lib/env.ts`: typed backend URL helper
- `src/index.css`: Tailwind CSS 4 import and global theme tokens
- `.env.example`: backend URL example

## Error Handling

The backend URL helper will fall back to `http://localhost:8000` if `VITE_API_URL` is not defined. The starter form remains client-only and will surface successful submission through Sonner rather than backend IO.

## Testing Strategy

At minimum, validate the base with a production build. If the template includes lint support, run lint as well. The goal of this setup is a clean compile and a working development startup.
