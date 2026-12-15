# Arushi's Blue Garden 💙

A private, glittery-black & royal-gold romantic garden where realistic blue roses and pink Stargazer lilies grow live on green stems, woven subtly with **"I love you, Arushi"** in **117 languages**.

## Customizing Personal Content

- **Names, Dates, Messages, Artist Links & Password**: Edit [`src/config.js`](src/config.js).
  - To change the secret numeric password, compute its SHA-256 hash:
    ```bash
    node -e "console.log(require('crypto').createHash('sha256').update('NEWDIGITS').digest('hex'))"
    ```
    and paste the hex digest into `CONFIG.passwordHash`.
- **Background Music**: Drop a compressed MP3 at `public/audio/theme.mp3` and set `customAudioPath: 'audio/theme.mp3'` in `src/config.js`. Leave it empty (`''`) to use the built-in Web Audio gentle chime & ambient pad.
- **Photos**: Place images in `public/` (`img1.jpg` through `img7.jpg`) or update the `photos` list in `src/config.js`.
- **Languages**: Edit [`src/data/languages.json`](src/data/languages.json) (see [`src/data/LANGUAGE_REVIEW.md`](src/data/LANGUAGE_REVIEW.md) for optional native-speaker review notes).

## Local Development & Build

```bash
npm install
npm run dev      # local dev server
npm run build    # production bundle in dist/
npm run preview  # preview production build
```
