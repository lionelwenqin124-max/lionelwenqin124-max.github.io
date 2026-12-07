# Bring It! ⏱️
Live: https://lionelwenqin124-max.github.io/bring-it/  (repo lionelwenqin124-max/lionelwenqin124-max.github.io, folder bring-it/)
A "bring it to the camera" word game for a young English beginner.

Main path: **iPad (one device)** — this iPad is both the big screen and the camera (front camera by default, flip button, mirrored inset preview; recognition uses the unmirrored stream).
Secondary path (from TPR Duel): PeerJS 4-digit code + QR, phone = camera, computer = big screen.

- words.js  — word bank and the month sections shown in the picker
- pics.js   — pictures (base64 webp)
- voice.json — Iris voice clips reused from AjieLand (base64 mp3); any line not in it uses the device voice
- app.js / index.html / style.css — the game (cache-bust ?v=2)

Recognition runs only in the browser: MediaPipe EfficientDet-Lite2 (COCO objects) + Tesseract.js (printed word cards). Video is never stored or uploaded.
Keys on a keyboard: Space/Enter = ✓ Got it · N next · P pause · R say again · F fullscreen.
To update: edit, bump ?v=N in index.html, push the changed files to bring-it/.
