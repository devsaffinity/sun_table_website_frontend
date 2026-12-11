# SunTable — web

Find terraces in the sun across Brussels. Next.js (App Router) + Tailwind v4 + Framer Motion + Zustand.

```bash
npm install
npm run dev     # http://localhost:3000
```

## Demo notes

- Data is mocked in `src/lib/data.ts` (places, sun windows, areas). The clock is fixed at **14:30** to match the designs.
- Sun logic lives in `src/lib/sun.ts`; time slider / presets move the "viewed" time up to 3 h ahead.
- Click the **weather chip** on the map to preview the cloudy state.
- Search **"Anderlecht"** + filter **Sunny now** to see the empty state.
- Auth is simulated (any valid email/password works); state is saved in `localStorage`.
