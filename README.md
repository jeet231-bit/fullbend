# Fullbend

A concept site for a fictional physical therapy and wellness clinic in Austin, Texas, designed and built by [Jeet Panchaal](https://jeet-panchaal-portfolio.web.app). It is not a real business. Nothing is sent, charged or stored on a server.

- **Booking flow:** service, practitioner or first available, a four-week schedule with booked times crossed out, details, confirmation, reschedule and cancel.
- **New patient form** with US phone and date formats.
- **Knee self-check** on the homepage, under "Where does it hurt?". Visitors bend a taped 3D knee to where theirs starts to hurt, and pain below 90° suggests an assessment with a button that opens the booking flow already filled in. The knee is plain WebGL (about 3 KB compressed) and loads only when it is nearly on screen. The slider still works without WebGL.

## Interface and motion

- Buttons, forms, calendar, time picker, dialog, menu, tabs, slider and accordion are [shadcn/ui](https://ui.shadcn.com) components restyled for the brand, in `src/components/ui`.
- [Motion](https://motion.dev) runs only on the booking page. The step bar is adapted from [React Bits](https://reactbits.dev) (see `licenses/react-bits.md`).
- The 3D knee moves only when the visitor moves it, so the page is the same with reduced motion on.
- Headlines are set in Newsreader and everything else in IBM Plex Sans. `src/fonts` holds Newsreader at display size, and the seven letters of Alexandria used in the logo.
- The numbers in the trust strip are invented, and the page says so.

## Photos

Free photos from [Unsplash](https://unsplash.com/license), cropped and desaturated. They show stock models, not the fictional staff, whose portraits are drawn.

| File in `public/photos` (each also has a `-small` version) | Photographer | Original |
|---|---|---|
| `studio` | Ahmet Kurt | [Reformer studio](https://unsplash.com/photos/a-room-filled-with-lots-of-different-types-of-equipment-2sXYx7sd-kg) |
| `room` | Ahmet Kurt | [Reformer studio, upright](https://unsplash.com/photos/a-room-filled-with-lots-of-machines-and-a-plant-7UoAoaVVyRE) |
| `hero` | yury kirillov | [Knee examination](https://unsplash.com/photos/a-man-getting-his-leg-examined-by-a-doctor-pbUWW-CBoqY) |
| `band` | Sincerely Media | [Resistance band exercise](https://unsplash.com/photos/a-person-holding-a-green-object-in-their-hand-mvHuY-t4QII) |
| `massage` | Toa Heftiba | [Back massage](https://unsplash.com/photos/person-massaging-the-back-of-a-woman-hBLf2nvp-Yc) |
| `runner` | Jenny Hill | [Runner on a gravel path](https://unsplash.com/photos/man-running-on-road-near-grass-field-mQVWb7kUoOE) |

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
