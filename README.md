# LabTrack — Smart Web-Based Computer Laboratory Asset Tracking System

> University of San Agustin · Smart Web-Based Fixed Asset Tracking and Predictive Monitoring System with QR Code Integration and Real-Time Analytics

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + Role-based access control |
| Real-time | Socket.io |
| QR Codes | qrcode + react-qr-reader |

---

## Project Structure

```
labtrack/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── api/             # Axios API calls
│   │   ├── components/      # Reusable UI components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Route pages
│   │   └── utils/           # Helpers
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                  # Express backend
│   ├── controllers/         # Route logic
│   ├── middleware/          # Auth, roles, validation
│   ├── prisma/              # DB schema & migrations
│   ├── routes/              # API route definitions
│   ├── app.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- VS Code (recommended extensions below)

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/labtrack.git
cd labtrack

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment

```bash
# In /server, copy the example env
cp .env.example .env
# Then fill in your DB credentials and JWT secret
```

### 3. Set up the database

```bash
cd server
npx prisma migrate dev --name init
npx prisma db seed
```

### 4. Run the app

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

Frontend: http://localhost:5173  
Backend API: http://localhost:4000

---

## User Roles

| Role | Access |
|------|--------|
| `ADMIN` | Full access — all assets, users, reports |
| `TECHNICIAN` | View & update maintenance records |
| `DEPT_HEAD` | View assets in their department |
| `CUSTODIAN` | Scan QR codes, view assigned assets |

---

## API Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login & get JWT |
| GET | `/api/assets` | List all assets |
| POST | `/api/assets` | Add new asset |
| GET | `/api/assets/:id` | Get asset detail |
| PUT | `/api/assets/:id` | Update asset |
| GET | `/api/assets/:id/qr` | Get QR code image |
| GET | `/api/maintenance` | List maintenance records |
| POST | `/api/maintenance` | Log maintenance |
| GET | `/api/audit` | Get audit trail logs |
| GET | `/api/analytics/summary` | Dashboard stats |

---

## Recommended VS Code Extensions

- **ESLint** — `dbaeumer.vscode-eslint`
- **Prettier** — `esbenp.prettier-vscode`
- **Prisma** — `Prisma.prisma`
- **Thunder Client** — `rangav.vscode-thunder-client`
- **Tailwind CSS IntelliSense** — `bradlc.vscode-tailwindcss`
- **GitLens** — `eamodio.gitlens`
- **DotENV** — `mikestead.dotenv`

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "feat: your feature"`
4. Push & open a pull request

---

## Authors

- Alexis Pacardo
- Ram Benedict Sermonia
- April Joy Tazan
- Renz Fuerza

University of San Agustin · 2026
