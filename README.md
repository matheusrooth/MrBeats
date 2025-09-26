# 🎵 MR.Beats

En modern webbapplikation för att upptäcka och utforska beats från olika genrer. Byggd med vanilla JavaScript och designad för optimal prestanda och användarupplevelse.

![MR.Beats Screenshot](https://via.placeholder.com/800x400/0e0f12/9aa4b2?text=MR.Beats+Screenshot)

## ✨ Features

### 🎧 Musikupplevelse
- **Genrefiltrering**: Bläddra genom beats efter genre med en smidig karusell
- **Sökfunktion**: Hitta specifika beats, artister eller stilar snabbt
- **Audiospelare**: Inbyggd spelare med play/pause och volymkontroll
- **Favorithantering**: Spara och hantera dina favoritbeats

### 👤 Användarhantering
- **Autentisering**: Säker inloggning och registrering
- **Användardata**: Personliga favoriter och preferenser
- **Responsiv design**: Fungerar perfekt på desktop och mobil

### 🚀 Tekniska Features
- **PWA-stöd**: Installera som app med webmanifest
- **SPA-routing**: Smidig navigation utan sidladdningar
- **Cache-busting**: Intelligent cache-hantering för utveckling och produktion
- **Offline-ready**: Service worker-stöd för offline-funktionalitet

## 🛠️ Teknisk Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Styling**: Tailwind CSS med custom tema
- **Build**: Node.js med http-server för utveckling
- **Deploy**: GitHub Pages med GitHub Actions
- **PWA**: Web App Manifest, Service Workers

## 🏃‍♂️ Lokal Körning

### Förutsättningar
- Node.js (v16 eller senare)
- npm eller yarn

### Installation och Start

```bash
# Klona repositoriet
git clone https://github.com/[username]/mr-beats.git
cd mr-beats

# Installera dependencies
npm install

# Starta utvecklingsserver
npm run dev
```

Applikationen kommer att vara tillgänglig på `http://localhost:8000`

### Utvecklingskommandon

```bash
# Starta utvecklingsserver med cache-busting
npm run dev

# Starta enkel HTTP-server
npm start

# Alternativ port
npm run dev:alt  # Port 8001
```

## 🚀 Deploy till GitHub Pages

Projektet är konfigurerat för automatisk deploy till GitHub Pages via GitHub Actions.

### Automatisk Deploy

1. **Push till main**: Varje push till `main`-branchen triggar automatisk deploy
2. **GitHub Actions**: Workflow bygger och publicerar sajten
3. **Live URL**: Sajten blir tillgänglig på `https://[username].github.io/[repo-name]/`

### Manuell Deploy

Du kan också trigga deploy manuellt via GitHub Actions-fliken i ditt repository.

### Cache-Busting för Produktion

För att uppdatera cache i produktion:

1. Öppna `config.js`
2. Bumpa `__APP_VERSION__` (t.ex. från "1.0.0" till "1.0.1")
3. Commit och push till main
4. GitHub Actions kommer automatiskt att deploya med nya cache-parametrar

```javascript
// config.js
window.__APP_VERSION__ = "1.0.1"; // Bumpa denna version
```

## 📁 Projektstruktur

```
mr-beats/
├── 📄 index.html          # Huvudsida
├── 📄 404.html            # SPA fallback för GitHub Pages
├── 📄 config.js           # App-konfiguration och versionshantering
├── 📄 site.webmanifest    # PWA manifest
├── 📁 js/                 # JavaScript-moduler
│   ├── app.js             # Huvudapplikation
│   ├── auth.js            # Autentisering
│   ├── player.js          # Audiospelare
│   ├── data.js            # Beatdata och API
│   └── ...
├── 📁 styles/             # CSS-filer
│   └── theme.css          # Huvudtema
├── 📁 assets/             # Statiska tillgångar
│   ├── audio/             # Ljudfiler
│   └── covers/            # Omslagsbilder
├── 📁 scripts/            # Build-scripts
│   └── cache-bust-prod.js # Produktions cache-busting
└── 📁 .github/workflows/  # GitHub Actions
    └── deploy.yml         # Deploy-workflow
```

## 🔧 Konfiguration

### Miljövariabler

Applikationen använder globala variabler för konfiguration:

- `__APP_VERSION__`: Appversion för cache-busting
- `__IS_PROD__`: Produktionsmiljö-flagga (auto-detekterad)
- `__DEV__`: Utvecklingsmiljö-flagga

### Cache-Busting

- **Utveckling**: Automatisk cache-clearing och service worker-avregistrering
- **Produktion**: Versionsbaserade URL-parametrar (`?v=1.0.0`)

## 🌐 Browser-stöd

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 PWA Features

- **Installbar**: Kan installeras som app på desktop och mobil
- **Offline-ready**: Grundläggande funktionalitet fungerar offline
- **Responsiv**: Optimerad för alla skärmstorlekar
- **Tema-integration**: Följer systemets mörka/ljusa tema

## 🤝 Bidrag

1. Forka projektet
2. Skapa en feature-branch (`git checkout -b feature/amazing-feature`)
3. Commit dina ändringar (`git commit -m 'Add amazing feature'`)
4. Push till branchen (`git push origin feature/amazing-feature`)
5. Öppna en Pull Request

## 📄 Licens

Detta projekt är licensierat under MIT License - se [LICENSE](LICENSE) filen för detaljer.

## 🙏 Erkännanden

- **Tailwind CSS** för styling-framework
- **GitHub Pages** för hosting
- **GitHub Actions** för CI/CD

---

**Live Demo**: [https://[username].github.io/mr-beats/](https://[username].github.io/mr-beats/)

**Utvecklad med ❤️ för musikälskare**