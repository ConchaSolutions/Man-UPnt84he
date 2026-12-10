# Ivan + Maena – Dec 19th 2026 – Guest photo wall

Guests scan a QR code → upload photos from their phone → photos land in Google Drive → a live slideshow on the projector shows them within ~10–15 seconds.

```
Guest phone ──► wedding/index.html ──► Apps Script ──► Google Drive folder
Projector   ◄── wedding/slideshow.html ◄── Apps Script ◄──┘
```

## 1. Deploy the backend (≈5 min, on the Google account that owns the Drive folder)

1. Go to https://script.google.com → **New project**. Name it `Wedding photos`.
2. Delete the sample code and paste the whole of `apps-script/Code.gs`.
3. Change `ADMIN_KEY` (line 13) to a secret word only you know.
4. **Deploy → New deployment → type: Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy**, approve the permissions (Google shows an "unverified app" warning for your own script: *Advanced → Go to … (unsafe)* is expected), and copy the **Web app URL** (ends in `/exec`).
6. Open `wedding/config.js` and paste that URL into `scriptUrl`.

> If you ever edit `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

The Drive folder must stay set to "Anyone with the link – Viewer" (it already is) so the projector can display the photos.

## 2. Put the pages on WordPress

Upload the **contents of the `wedding/` folder** to a folder named `ivan-and-maena` in your site's root (the same place as `wp-content`), via cPanel File Manager or FTP. Final addresses:

- Guests: `https://conchasolutions.com/ivan-and-maena/`
- Projector: `https://conchasolutions.com/ivan-and-maena/slideshow.html`

Make sure no WordPress page or post already uses the slug `ivan-and-maena`.

## 3. QR code

If the final address differs from the one above, edit `shareUrl` in `wedding/config.js`, then:

```
pip install segno
python3 make_qr.py https://YOURSITE/ivan-and-maena/
```

This rewrites `wedding/assets/qr.png` / `qr.svg` (used on the slideshow and for the table cards). Re-upload `wedding/assets`.

## 4. Wedding day – projector laptop

1. Open `https://…/ivan-and-maena/slideshow.html?admin=YOUR_SECRET` in Chrome.
2. Press **F** (or double-click) for full screen. Set the laptop to never sleep.
3. Press **H** to hide the photo currently on screen (it is moved to a `Hidden` subfolder in Drive, not deleted).
4. If the Wi-Fi drops, the slideshow keeps looping what it already has and reconnects on its own.

## Test checklist (before Dec 19)

- [ ] Upload from an iPhone and an Android phone, on Wi-Fi and on mobile data
- [ ] Photo appears in the Drive folder, then on the slideshow within ~15 s
- [ ] Hide key works; hidden photo lands in `Hidden`
- [ ] Unplug the internet for 1 minute – slideshow keeps looping
- [ ] Scan the printed table card from 1 m away
- [ ] Leave the slideshow running for 2+ hours

## Branding still to do

Colours and fonts are placeholders (`wedding/assets/style.css`). Drop the monogram in as `wedding/assets/monogram.svg` (or `.png` and edit `index.html`).
