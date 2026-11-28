# IT Student Association - Finance Dashboard

نظام إدارة مالية متكامل للجنة المالية في جمعية طلاب تقنية المعلومات، مع نظام صلاحيات ثنائي المستويات.

A complete financial management system for the IT Student Association's Finance Committee, featuring a two-tier role-based access control system.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone and navigate
cd it-finance-dashboard

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## 🔐 Authentication System (Two-Tier Access)

### Passwords & Roles

| Role | Password | Permissions |
|------|----------|-------------|
| **Chief (رئيس المكتب)** | `ITFin-Chief-2025` | Full admin access |
| **Member (عضو)** | `ITFin-Member-2025` | Restricted access |

> ⚠️ **Security Note**: These are default demo passwords. In production, use environment variables and proper password hashing (bcrypt/argon2) with a secure backend.

### How It Works
- Single password field — no visible role selector
- System detects role from password hash automatically
- Session-based auth with 30-minute inactivity expiry
- Max 5 login attempts before 5-minute lockout
- Role badge displayed in header (Gold for Chief, Emerald for Member)

## 👑 Role Permissions

### Chief (رئيس المكتب) - Full Access
- ✅ Add, edit, delete **ANY** transaction
- ✅ Approve/reject pending transactions
- ✅ Manage supervisor names (5 total)
- ✅ View full activity log (all users)
- ✅ Export CSV & print reports
- ✅ Set budget goals per category
- ✅ View all financial totals
- ✅ Access "Pending Approvals" panel

### Members (الأعضاء) - Restricted Access
- ✅ Add new transactions → **auto-saved as "Pending Approval"**
- ✅ View dashboard, charts, approved transactions
- ✅ Edit **only their own pending** transactions
- ✅ See "بانتظار الاعتماد" banner with their pending count
- ❌ Cannot delete transactions
- ❌ Cannot approve/reject transactions
- ❌ Cannot edit approved transactions
- ❌ Cannot manage supervisors
- ❌ Cannot export/print
- ❌ See only their own activity log

## 📊 Features

### Dashboard
- **Overview Cards**: Total Balance, Income, Expenses, Pending Reimbursements
- **Interactive Charts**: Monthly Income vs Expenses (Bar), Category Breakdown (Pie)
- **Recent Transactions**: Last 10 with search & filter
- **Financial Health Score**: 0-100 score with recommendations
- **Pending Approvals Panel** (Chief only): Quick approve/reject

### Transactions Module
- Add: Amount, Type (Income/Expense), Category, Date, Description, Supervisor
- 5 Categories: Events, Equipment, Software, Marketing, Misc
- Status: Approved (Chief auto) / Pending (Member default)
- Edit/Delete with role-based restrictions
- LocalStorage persistence
- CSV Export (Chief only)

### Supervisor Profiles (5 Predefined)
- 1 Chief + 4 Members (editable by Chief only)
- Shows who added each transaction
- Activity log per supervisor

### Settings
- Language: Arabic (RTL) / English (LTR)
- Theme: Dark (default) / Light
- Supervisor management (Chief only)
- Budget goals per category (Chief only)
- Activity log with filtering

### UI/UX
- RTL Arabic default with EN/AR toggle
- Dark mode default (sleek fintech look)
- Responsive mobile-first design
- Color scheme: Deep Navy + Emerald + Gold
- Glassmorphism cards, smooth animations
- Fonts: Cairo/Tajawal (Arabic), Inter (English)
- Toast notifications for all actions
- Accessibility: Keyboard nav, ARIA labels, contrast

## 🛠 Tech Stack

| Category | Technology |
|----------|------------|
| Framework | React 18 + Vite + TypeScript |
| Styling | Tailwind CSS + Custom Components |
| State | Zustand (with persistence) |
| Routing | React Router v6 |
| Charts | Recharts |
| Dates | date-fns |
| Icons | Lucide React |
| Utils | clsx, tailwind-merge, crypto-js |

## 📁 Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Toast.tsx
│   │   ├── Dropdown.tsx
│   │   ├── Tabs.tsx
│   │   └── Table.tsx
│   ├── layout/          # Layout components
│   │   ├── Header.tsx
│   │   └── Layout.tsx
│   └── charts/          # Chart components
│       ├── MonthlyChart.tsx
│       ├── CategoryChart.tsx
│       └── HealthScore.tsx
├── pages/
│   ├── Login.tsx
│   ├── Dashboard.tsx
│   ├── Transactions.tsx
│   └── Settings.tsx
├── store/
│   └── index.ts         # Zustand stores
├── lib/
│   ├── utils.ts         # Utility functions
│   ├── permissions.ts   # Permission helpers
│   └── translations.ts  # i18n system
├── constants/
│   └── auth.ts          # Auth constants & passwords
├── types/
│   └── index.ts         # TypeScript types
├── App.tsx              # Routes
├── main.tsx             # Entry point
└── index.css            # Global styles
```

## ⚙️ Configuration

### Changing Passwords
Edit `src/constants/auth.ts`:

```typescript
export const DEFAULT_PASSWORDS = {
  [ROLES.CHIEF]: 'YOUR_NEW_CHIEF_PASSWORD',
  [ROLES.MEMBER]: 'YOUR_NEW_MEMBER_PASSWORD',
} as const;

// Regenerate hashes using: crypto-js SHA256
export const PASSWORD_HASHES = {
  [ROLES.CHIEF]: 'NEW_HASH_HERE',
  [ROLES.MEMBER]: 'NEW_HASH_HERE',
} as const;
```

### Session Settings
```typescript
export const SESSION_CONFIG = {
  EXPIRY_MINUTES: 30,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_MINUTES: 5,
} as const;
```

### Supervisor Names
Default supervisors in `src/store/index.ts`:
```typescript
const defaultSupervisors: Supervisor[] = [
  { id: 'chief-1', name: 'أحمد محمد', role: ROLES.CHIEF },
  { id: 'member-1', name: 'سارة عبدالله', role: ROLES.MEMBER },
  { id: 'member-2', name: 'محمد علي', role: ROLES.MEMBER },
  { id: 'member-3', name: 'فاطمة الزهراء', role: ROLES.MEMBER },
  { id: 'member-4', name: 'خالد بن الوليد', role: ROLES.MEMBER },
];
```

## 🔒 Security Notes

### Current Implementation (Client-Side Demo)
- Passwords hashed with SHA-256 (crypto-js)
- Stored in constants — **NOT secure for production**
- localStorage for session/transactions
- Role derived from password hash comparison

### Production Requirements
1. **Backend API** with proper authentication
2. **bcrypt/argon2** for password hashing
3. **JWT/Session cookies** with HttpOnly, Secure flags
4. **HTTPS only** in production
5. **Rate limiting** on auth endpoints
6. **CSRF protection**
7. **Audit logging** to database
8. **Environment variables** for secrets

## 📝 License

MIT License - Built for IT Student Association Finance Committee

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

## 📞 Support

For issues or questions, contact the Finance Committee.

---

**Built with ❤️ for the IT Student Association**