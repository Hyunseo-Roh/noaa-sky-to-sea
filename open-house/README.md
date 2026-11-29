# Open House sign-up

The NOAA Open House sign-up kiosk and its tickets, as one self-contained page (`index.html`). It is a design concept for a student project and says so on the page; nothing typed leaves the device.

- Sign up in four steps, in English or Spanish: who is coming, what to see, the pass, what is next.
- Show my pass: the Open House pass and the NOAA Day ticket, each with a real QR code, behind two tabs.
- `#kiosk`: kiosk mode, with a code on the start screen that opens this page on a phone, and a reset after 20 seconds (or 2 minutes left alone).
- `#noaa-day`: the NOAA Day ticket on its own (a guest preview before sign-up).
- `#checked-in`: what the pass turns to once the reader at the Hall A doors has read it: you are in, where the digital wall is, and the screens for your picks.

Built from the Package workspace (`kiosk_template.html` and `build_kiosk.py`). Lato and the NOAA logo are embedded. The QR codes use Kazuhiko Arase's QRCode for JavaScript (MIT), bundled in the page.
