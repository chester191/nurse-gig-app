# Nurse Gig App - Angular Frontend (Starter)

This is a simplified educational replica of a Clipboard Health-style gig nursing marketplace.

## Setup

```bash
# Install Angular CLI if needed
npm install -g @angular/cli

# Create new Angular project (or copy these files into an existing one)
ng new nurse-gig-frontend --routing --style=css
cd nurse-gig-frontend

# Then copy the component files below into src/app/
```

## Key Components to Implement

### 1. Auth Service (`auth.service.ts`)
Handles login/register and JWT storage.

### 2. Shift Service (`shift.service.ts`)
Fetches available shifts with personalized rates, books shifts.

### 3. Shift List Component
Displays cards with:
- Facility name, role, time
- Offered rate (and strikethrough if present)
- Book button

### 4. Facility Dashboard
Form to post new shifts.

## Environment
Update `src/environments/environment.ts` with API URL:
```
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

The backend pricing algorithm creates different rates for different users on the same shift (simulating the audit findings). This is useful for studying expected value and "win probability" of securing shifts at good rates.
