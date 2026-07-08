# BodegaFrontend

Base minima para arrancar un frontend con:

- React 18.3
- TypeScript
- Vite
- React Router 7
- Tailwind CSS 4
- shadcn/ui + Radix UI
- React Hook Form
- Sonner

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Variables de entorno

Duplica `.env.example` a `.env` y ajusta:

```dotenv
VITE_API_URL=http://localhost:8000
```

## Estructura inicial

```text
src/
  components/ui/
  lib/
  routes/
```

La app inicial deja lista la ruta `/`, un formulario de prueba y una utilidad para apuntar al backend FastAPI.
