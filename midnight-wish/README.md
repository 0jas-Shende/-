# A Midnight Wish ✨

## Add your things
| What | Where |
|---|---|
| Song | `public/music.mp3` (exactly this name, all lowercase) |
| Photos | drop into `src/photos/` as `01.jpg`, `02.jpg`, `03.jpg`... |
| Words, captions, year | `src/config.js` |

- **Song:** use a copy you're permitted to use. Note that the deployed file can be downloaded by anyone who has the link.
- **Photos:** JPG, PNG or WEBP. iPhone HEIC files won't work, so export them as JPG. Keep each under ~500 KB (sending a photo to yourself on WhatsApp shrinks it). Portrait 4:5 looks best; others are centre-cropped. Placeholders disappear as soon as you add one real photo.
- **Captions:** edit `memories.captions` in `src/config.js`, in the same order as the filenames.

## Deploy on Render (from a computer)
1. On github.com create a **new private repository**.
2. Click **uploading an existing file** and drag in everything *inside* this folder, including `src` and `public`. Don't upload `node_modules` or `dist`. Commit.
3. On render.com choose **New → Static Site** and connect the repository.
4. Set **Build Command** `npm install && npm run build` and **Publish Directory** `dist`.
5. Click **Create Static Site**. When it says Live, copy the `onrender.com` link.
6. Open it on your own phone, tap the button, check song and photos, then send it.

No environment variables or backend are needed. Later commits redeploy automatically.
A private repository hides the source, but the published site is open to anyone with the link.

## Run locally (optional, Node 22.12+)
    npm install
    npm run dev       # preview while editing
    npm run build     # production build in dist/

## If something's off
- **No sound:** check the file is `public/music.mp3`, turn media volume up, tap play on the player.
- **Opened inside WhatsApp and it misbehaves:** use the menu to open it in Chrome or Safari.
- **Less movement:** phones with "Reduce motion" on get a calm version with no fireworks or bursts.
