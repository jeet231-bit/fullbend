# Fullbend

A concept site for a fictional physical therapy and wellness clinic in Austin, Texas, designed and built by [Jeet Panchaal](https://jeet-panchaal-portfolio.web.app). It is not a real business. Nothing is sent, charged or stored on a server.

- **Booking flow:** service, practitioner or first available, a four-week schedule with booked times crossed out, details, confirmation, reschedule and cancel.
- **New patient form** with US phone and date formats.
- **Taped 3D knee** in the hero, written in plain WebGL (about 3 KB compressed). It loads after the page and is replaced by a still image when reduced motion is on.

## Interface and motion

- Buttons, forms, calendar, time picker, dialog, menu, tabs, slider and accordion are [shadcn/ui](https://ui.shadcn.com) components restyled for the brand, in `src/components/ui`.
- [Motion](https://motion.dev) runs only on the booking page. The step bar is adapted from [React Bits](https://reactbits.dev) (see `licenses/react-bits.md`).
- The 3D knee is the one standout moment, so nothing else moves on its own.

## Run it

```
npm install
npm run dev        # development server
npm test           # schedule tests
npm run typecheck
npm run build      # builds, then writes one HTML file per route
npm run preview    # serves dist/ with the same routes as Vercel
```

## Where things are

- `src/content.ts`: every service, price, person, opening hour and question.
- `src/lib/schedule.ts`: openings, US holidays and Central Time.
- `src/lib/leg.ts`: the 3D leg.
- `vercel.json`: the list of real routes. To add a page, add it here, to `pages` in `src/content.ts`, to `routes` in `src/App.tsx`, and to `pageFiles` in `scripts/prerender.mjs`.

Built with React, TypeScript, Vite, Tailwind CSS and React Router, shadcn/ui and Motion.
