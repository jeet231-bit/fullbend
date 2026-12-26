# Fullbend

A concept site for a fictional physical therapy and wellness clinic in Austin, Texas, designed and built by [Jeet Panchaal](https://jeet-panchaal-portfolio.web.app). It is not a real business. Nothing is sent, charged or stored on a server.

- **Booking flow:** service, practitioner or first available, a four-week schedule with booked times crossed out, details, confirmation, reschedule and cancel.
- **New patient form** with US phone and date formats.
- **Taped 3D knee** in the hero, written in plain WebGL (about 3 KB compressed). It loads after the page and is replaced by a still image when reduced motion is on.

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
- `vercel.json`: the list of real routes. To add a page, add it here, to `pages` in `src/content.ts`, and to `src/App.tsx`.

Built with React, TypeScript, Vite, Tailwind CSS and React Router.
