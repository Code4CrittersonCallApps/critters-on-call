# Google Play tester + booking-help letter flyer

Letter (8.5 x 11) print PDF and share PNG for recruiting closed testers and driving bookings.

## Live (cache-bust `?v=1128a`)

- Page: https://code4crittersoncallapps.github.io/critters-on-call/google-play-test/?v=1128a
- PDF: https://code4crittersoncallapps.github.io/critters-on-call/google-play-test/flyer.pdf?v=1128a
- PNG: https://code4crittersoncallapps.github.io/critters-on-call/google-play-test/png/flyer.png?v=1128a

## CTAs used

- Booking QR: `https://sheehanhomestead.com/booking-help` (canonical 200; `www` 301s here)
- Play test: text **GAMER** to **914-263-1311** (same business/lead number used on wheel letters: "text WHEEL / PRIZE"). Second QR opens `sms:+19142631311?body=GAMER` (Android format; testers need Android).

## Rebuild

```bash
./render.sh
```

Source: `flyer.html`. Brand fonts live in `assets/`.
