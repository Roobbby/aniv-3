# 2.5D Pixel Quest — Anniversary

Kado anniversary interaktif berbasis **Three.js + Vanilla JS** yang berjalan 100% statis (tanpa backend).

## Cara menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # output ke /dist
```

## Cara kustomisasi

Semua konten personal ada di satu file:

```
src/config/content.js
```

Yang bisa diganti:
- `pinCode` — kode PIN pembuka (tanggal jadian, misal `'1407'`). Kosongkan `''` untuk melewati PIN.
- `partnerName` / `senderName`
- `introLetter` — surat di kotak surat
- `dialogues` — percakapan NPC
- `mainScrollLetter` — surat panjang anniversary
- `albumItems` — tambahkan field `image: '/foto.jpg'` untuk foto nyata
- `notes` — tiga sticky notes
- `playlist` — tambahkan `src: '/lagu.mp3'` untuk musik nyata
- `cakeMessage` / `cakeWishResponse`

## Deploy ke GitHub Pages

1. `npm run build`
2. Push folder `dist/` ke branch `gh-pages` (atau gunakan GitHub Actions)
3. Set Pages source ke branch `gh-pages`, root `/`

## Deploy ke Cloudflare Pages

1. Connect repo di dashboard Cloudflare Pages
2. Build command: `npm run build`
3. Build output directory: `dist`

## Kontrol

| Platform | Gerak | Interaksi |
|----------|-------|-----------|
| Desktop  | WASD / Arrow Keys | E atau Space |
| Mobile   | D-Pad kiri bawah | Tombol E kanan bawah |

