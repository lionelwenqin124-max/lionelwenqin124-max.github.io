# Bring It! ⏱️
Live: https://lionelwenqin124-max.github.io/bring-it/  (repo lionelwenqin124-max/lionelwenqin124-max.github.io, folder bring-it/)
A "bring it to the camera" word game for a young English beginner. Built on TPR Duel's pairing design (PeerJS 4-digit code + QR, phone = camera, computer = big screen).
- words.js  — word bank and the month sections shown in the picker (edit here to add Month 2, 3 …)
- pics.js   — pictures (base64 webp)
- voice.json — Iris voice clips reused from AjieLand (base64 mp3); any line not in it uses the device voice
- app.js / index.html / style.css — the game
Recognition runs only in the browser: MediaPipe EfficientDet-Lite2 (COCO objects) + Tesseract.js (printed word cards). Video is never stored or uploaded.
Keys on the big screen: Space/Enter = ✓ Got it · N next · P pause · R say again · F fullscreen.
To update: edit, bump ?v=N in index.html, push the changed files to bring-it/.
