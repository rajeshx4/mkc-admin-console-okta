# POC-MKC — Okta Multi-App Authentication POC

## Project Structure

```
poc-mkc/
├── login-app/        # Angular 17 login app (port 4200)
├── admin-app/        # Angular 17 admin app (port 4300)
├── backend/          # Node.js Express backend (port 3000)
├── install-all.bat   # One-click install all dependencies
└── start-all.bat     # One-click start all apps
```

---

## Step 1: Configure Okta

Before running, replace the placeholder values in these files:

### login-app
`login-app/src/environments/environment.ts`
```typescript
export const environment = {
  oktaIssuer: 'https://dev-XXXXXXX.okta.com/oauth2/default',
  oktaClientId: '0oaXXXXXXXXXXXXXX',
  loginRedirectUri: 'http://localhost:4200/login/callback',
  logoutRedirectUri: 'http://localhost:4200'
};
```

### admin-app
`admin-app/src/environments/environment.ts`
```typescript
export const environment = {
  oktaIssuer: 'https://dev-XXXXXXX.okta.com/oauth2/default',
  oktaClientId: '0oaXXXXXXXXXXXXXX',
  loginRedirectUri: 'http://localhost:4300/login/callback',
  logoutRedirectUri: 'http://localhost:4300',
  backendUrl: 'http://localhost:3000'
};
```

### backend
`backend/.env`
```
OKTA_ISSUER=https://dev-XXXXXXX.okta.com/oauth2/default
OKTA_CLIENT_ID=0oaXXXXXXXXXXXXXX
PORT=3000
ALLOWED_ORIGINS=http://localhost:4200,http://localhost:4300
```

---

## Step 2: Okta Developer Console Setup

1. Go to https://developer.okta.com
2. Create a new **OIDC - Single Page Application**
3. Set **Sign-in redirect URIs**:
   - `http://localhost:4200/login/callback`
   - `http://localhost:4300/login/callback`
4. Set **Sign-out redirect URIs**:
   - `http://localhost:4200`
   - `http://localhost:4300`
5. Enable **Trusted Origins** for:
   - `http://localhost:4200`
   - `http://localhost:4300`
6. Copy the **Client ID** and **Okta Domain**

---

## Step 3: Install Dependencies

Double-click `install-all.bat` or run in terminal:

```cmd
cd C:\Users\rajesh.x4\Rajesh\poc-mkc
install-all.bat
```

Or manually:

```cmd
cd login-app && npm install --legacy-peer-deps
cd ..\admin-app && npm install --legacy-peer-deps
cd ..\backend && npm install
```

---

## Step 4: Start All Apps

Double-click `start-all.bat` or run:

```cmd
start-all.bat
```

Or manually in 3 separate terminals:

```cmd
# Terminal 1
cd backend && npm start

# Terminal 2
cd login-app && npm start

# Terminal 3
cd admin-app && npm start
```

---

## URLs

| App        | URL                          |
|------------|------------------------------|
| Login App  | http://localhost:4200        |
| Admin App  | http://localhost:4300        |
| Backend    | http://localhost:3000        |
| Health     | http://localhost:3000/health |
| Profile API| http://localhost:3000/api/profile |

---

## How Session Sharing Works

1. User clicks **Login** on the Login App (port 4200)
2. Redirected to Okta hosted login page
3. After login, Okta redirects back to Login App with tokens
4. Tokens are stored in **localStorage** (shared across same domain tabs)
5. Admin App (port 4300) uses the **same Okta clientId and issuer**
6. When user navigates to Admin App, the **AuthGuard** checks Okta session
7. If session exists (silent auth via Okta cookie), access is granted without re-login
8. If session expired, user is redirected back to Okta login

---

## Auth Guard (Admin App)

The Admin App protects all routes via `AuthGuard`:

```typescript
async canActivate(): Promise<boolean> {
  const isAuthenticated = await this.oktaAuth.isAuthenticated();
  if (!isAuthenticated) {
    await this.oktaAuth.signInWithRedirect();
    return false;
  }
  return true;
}
```

---

## Backend API Endpoints

| Method | Endpoint       | Auth Required | Description              |
|--------|---------------|---------------|--------------------------|
| GET    | /health       | No            | Health check             |
| GET    | /api/profile  | Yes (Bearer)  | Get profile from JWT     |
| GET    | /api/claims   | Yes (Bearer)  | Get all JWT claims       |

---

# POC-MKC - Multi-App Architecture

## Application Map

| App Folder         | Name               | Port | Description                              |
|--------------------|--------------------|------|------------------------------------------|
| `admin-console-new` | Admin Console New  | 4200 | Login page (username/password + SSO)     |
| `market-connect`    | Market Connect     | 4201 | Dashboard with Okta user details         |
| `admin-console-old`| Admin Console Old  | 4202 | Dashboard with Okta user details         |
| `landing-app`      | Landing App        | 4203 | Radio button selector after SSO login    |

## User Flow

```
Admin Console New (4200)
  ├── Username/Password login → (direct Okta auth)
  └── "Colleague as SSO" button
        └── Okta SSO Redirect
              └── Landing App (4203)
                    ├── Select "Market Connect"     → Market Connect (4201)
                    └── Select "Admin Console Old"  → Admin Console Old (4202)
```

## Okta Configuration

Replace `{yourOktaDomain}` and `{yourClientId}` in **each app's** `src/app/app.config.ts`:

- `admin-console-new/src/app/app.config.ts` → redirectUri: `http://localhost:4200/login/callback`
- `market-connect/src/app/app.config.ts` → redirectUri: `http://localhost:4201/login/callback`
- `admin-console-old/src/app/app.config.ts` → redirectUri: `http://localhost:4202/login/callback`
- `landing-app/src/app/app.config.ts` → redirectUri: `http://localhost:4203/login/callback`

Also register all 4 redirect URIs in your **Okta application settings**.

## Shared Database

Both **Market Connect** and **Admin Console Old** connect to the same database.
Configure the shared backend API URL in each app's environment file:

```
src/environments/environment.ts
export const environment = {
  apiBaseUrl: 'http://localhost:3000/api'  // shared backend
};
```

## Setup & Run

```bash
# Install dependencies for each app
cd admin-console-new  && npm install
cd ../market-connect  && npm install
cd ../admin-console-old && npm install
cd ../landing-app && npm install

# Run all apps simultaneously (4 terminals)
cd admin-console-new  && ng serve --port 4200
cd market-connect     && ng serve --port 4201
cd admin-console-old  && ng serve --port 4202
cd landing-app        && ng serve --port 4203
```
