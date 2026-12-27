![Project banner](docs/banner.svg)

# Financial Management System

[![CI](https://github.com/tahadeab/financial-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/tahadeab/financial-management-system/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/tahadeab/financial-management-system?style=flat&logo=github)](https://github.com/tahadeab/financial-management-system/releases/latest)
[![CodeQL](https://github.com/tahadeab/financial-management-system/actions/workflows/codeql.yml/badge.svg)](https://github.com/tahadeab/financial-management-system/actions/workflows/codeql.yml)

> **In 30 seconds:** a bilingual (Arabic RTL / English) financial system — accounts, transactions, budgets, debts, invoices, reports and 2FA (React · tRPC · Drizzle · MySQL/TiDB). **Try it:** [Releases](https://github.com/tahadeab/financial-management-system/releases/latest) · **Run it:** `cp .env.example .env.local`, `pnpm install`, `pnpm db:push`, `pnpm dev`.

A comprehensive financial management application built with modern web technologies. This system provides complete tools for managing accounts, transactions, expenses, debts, invoices, and financial reports with advanced security features.

## Features

### Core Financial Management
- **Account Management**: Create and manage multiple financial accounts with real-time balance tracking
- **Transaction Tracking**: Record and categorize income and expenses with detailed filtering and search
- **Category Management**: Organize transactions with customizable expense and income categories
- **Debt Tracking**: Monitor and manage debts with payment status and due date tracking
- **Invoice Management**: Import and manage invoices with automatic data extraction
- **Budget Planning**: Set and monitor financial budgets with real-time progress tracking

### Advanced Features
- **Comprehensive Dashboard**: Real-time financial overview with charts and statistics
- **Financial Reports**: Generate detailed monthly, weekly, and category-based reports
- **Data Export**: Export financial data to PDF and Excel formats
- **Two-Factor Authentication (2FA)**: Enhanced account security with TOTP support
- **Security Dashboard**: Monitor login history, manage trusted devices, and track security events
- **Multi-Language Support**: Full support for Arabic and English with RTL/LTR layout support

### Security Features
- **Two-Factor Authentication**: TOTP-based 2FA with backup codes
- **Trusted Device Management**: Manage and revoke trusted devices
- **Session Management**: Monitor and control active sessions
- **Security Event Logging**: Track all security-related events and suspicious activities
- **Login History**: Detailed login records with IP addresses and device information

## Technology Stack

### Frontend
- **React 19**: Modern UI library with hooks and concurrent features
- **TypeScript**: Type-safe JavaScript for better development experience
- **Tailwind CSS 4**: Utility-first CSS framework with OKLCH color support
- **Vite**: Fast build tool and development server
- **Wouter**: Lightweight client-side router
- **tRPC**: End-to-end type-safe API communication
- **React Query**: Data fetching and caching library

### Backend
- **Express.js**: Lightweight Node.js web framework
- **tRPC**: Type-safe RPC framework
- **Drizzle ORM**: Type-safe database ORM
- **MySQL/TiDB**: Relational database

### Development Tools
- **Vitest**: Fast unit testing framework
- **ESLint**: Code quality and style enforcement
- **Prettier**: Code formatting
- **pnpm**: Fast package manager

## Getting Started

### Prerequisites
- Node.js 18+ and npm/pnpm
- MySQL 8.0+ or TiDB compatible database
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd financial_management_system
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   Copy the committed template and fill in your local values:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   DATABASE_URL=mysql://user:password@localhost:3306/financial_db
   JWT_SECRET=your-secret-key-here
   VITE_APP_ID=your-app-id
   OAUTH_SERVER_URL=https://oauth.example.com
   VITE_OAUTH_PORTAL_URL=https://portal.example.com
   ```
   `.env.local` is git-ignored; never commit real credentials.

4. **Set up the database**
   ```bash
   pnpm db:push
   ```

5. **Start the development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:3000`

### Development Commands

- **Start development server**: `pnpm dev`
- **Build for production**: `pnpm build`
- **Run tests**: `pnpm test`
- **Run tests in watch mode**: `pnpm test:watch`
- **Push database migrations**: `pnpm db:push`
- **Generate database migrations**: `pnpm db:generate`
- **Open database studio**: `pnpm db:studio`

## Project Structure

```
financial_management_system/
├── client/                          # Frontend application
│   ├── src/
│   │   ├── pages/                  # Page components
│   │   ├── components/             # Reusable UI components
│   │   ├── contexts/               # React contexts
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── lib/                    # Utility functions and libraries
│   │   ├── App.tsx                 # Main app component
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Global styles
│   ├── public/                     # Static assets
│   └── index.html                  # HTML template
├── server/                          # Backend application
│   ├── routers.ts                  # tRPC route definitions
│   ├── db.ts                       # Database helper functions
│   ├── storage.ts                  # File storage helpers
│   ├── *test.ts                    # Test files
│   └── _core/                      # Core server utilities
├── drizzle/                         # Database schema and migrations
│   ├── schema.ts                   # Database table definitions
│   └── migrations/                 # Migration files
├── shared/                          # Shared types and constants
├── package.json                     # Project dependencies
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript configuration
└── README.md                        # This file
```

## Database Schema

The application uses the following main tables:

- **users**: User accounts and authentication
- **userProfiles**: Extended user profile information
- **accounts**: Financial accounts
- **categories**: Transaction categories
- **transactions**: Financial transactions
- **debts**: Debt tracking
- **invoices**: Invoice management
- **twoFactorAuth**: 2FA configuration
- **backupCodes**: 2FA backup codes
- **loginAttempts**: Login history
- **trustedDevices**: Trusted device management
- **sessionManagement**: Active session tracking
- **securityEvents**: Security event logging

## API Documentation

The application uses tRPC for API communication. All routes are type-safe and auto-documented.

### Available Routes

#### Authentication
- `auth.me`: Get current user information
- `auth.logout`: Logout current user

#### Two-Factor Authentication
- `twoFactorAuth.generateSecret`: Generate 2FA secret
- `twoFactorAuth.verify`: Verify 2FA code
- `twoFactorAuth.disable`: Disable 2FA
- `twoFactorAuth.getStatus`: Get 2FA status
- `twoFactorAuth.getBackupCodes`: Get backup codes
- `twoFactorAuth.useBackupCode`: Use backup code

#### Security Dashboard
- `security.getTrustedDevices`: Get trusted devices
- `security.removeTrustedDevice`: Remove trusted device
- `security.getActiveSessions`: Get active sessions
- `security.terminateSession`: Terminate session
- `security.getSecurityEvents`: Get security events

#### Financial Management
- `accounts.list`: List all accounts
- `accounts.create`: Create new account
- `accounts.update`: Update account
- `accounts.delete`: Delete account
- `transactions.list`: List transactions
- `transactions.create`: Create transaction
- `transactions.update`: Update transaction
- `transactions.delete`: Delete transaction

## Testing

The project includes comprehensive test coverage using Vitest.

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run specific test file
pnpm test server/auth.logout.test.ts
```

## Security Considerations

- All sensitive data is encrypted and stored securely
- Two-factor authentication is recommended for all users
- Regular security audits and updates are performed
- Database connections use SSL/TLS encryption
- API endpoints are protected with authentication and authorization
- CORS is configured to prevent unauthorized access

## Performance Optimization

- Database queries are optimized with proper indexing
- Frontend code is split and lazy-loaded
- Static assets are cached with content hashing
- API responses are cached with React Query
- Database connections use connection pooling

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Ensure MySQL/TiDB server is running
- Check database credentials
- Verify network connectivity

### Build Issues
- Clear node_modules and reinstall: `rm -rf node_modules && pnpm install`
- Clear Vite cache: `rm -rf .vite`
- Rebuild: `pnpm build`

### Development Server Issues
- Kill existing process: `pkill -f "node.*vite"`
- Restart development server: `pnpm dev`
- Check for port conflicts on port 3000

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Support

For issues, questions, or suggestions, please open an issue in the project repository.

## Changelog

### Version 1.0.0
- Initial release with core financial management features
- Two-factor authentication system
- Security dashboard and event logging
- Multi-language support (Arabic and English)
- Comprehensive financial reports and analytics

---

**Author**: Taha Deab

**Last Updated**: January 2026
