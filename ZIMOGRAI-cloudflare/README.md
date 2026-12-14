# ЗИМОГРАЙ 🎄 — Велика новорічна пригода

Статична версія вебпроєкту, підготовлена для публікації через **GitHub + Cloudflare Pages**.

## Структура проєкту

- `index.html` — головна сторінка з усіма інтерактивними активностями
- `static/` — стилі (`zimograi.css`), скрипти (`zimograi.js`) та зображення (`winter-kingdom.png`)
- `manifest.webmanifest`, `sw.js`, `icon.svg` — файли PWA та іконка сайту

## Розгортання на Cloudflare Pages через GitHub

1. Розпакуйте цей архів та завантажте всі файли у корінь нового репозиторію на **GitHub**.
2. У панелі керування **Cloudflare** перейдіть у **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Оберіть ваш репозиторій.
4. У налаштуваннях збірки (Build settings) залиште стандартні значення для статичного сайту:
   - **Framework preset:** `None`
   - **Build command:** залишити порожнім
   - **Build output directory:** `/` (або залишити порожнім)
5. Натисніть **Save and Deploy**.
