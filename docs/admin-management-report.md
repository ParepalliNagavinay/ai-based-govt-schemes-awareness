# Admin management implementation report

## Implemented

- Citizen and administrator signup selection, verified-account access requests,
  status screen, refresh and logout.
- Database-backed approval, rejection, suspension, reactivation, revocation,
  permission assignment and Super Admin promotion/demotion. Self-changes are
  blocked. The first Super Admin is bootstrapped by the project owner.
- Responsive administrator workspace with navigation, overview statistics and
  charts, searchable and paginated approval tables, dialogs, user directory,
  state-specific scheme editing, existing image upload and sheet import,
  self-reported application tracking, notifications, profile editing and
  access-change audit history.
- FastAPI administrator checks use verified tokens and current database access
  records. Scheme writes and image operations require the corresponding permission.

## Files changed

- `frontend/src/app.js`
- `frontend/src/main.jsx`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/components/AdminProtectedRoute.jsx`
- `frontend/src/components/AdminWorkspace.jsx`
- `frontend/src/admin.css`
- `frontend/tests/auth-ui.test.mjs`
- `frontend/tests/admin-preview/` — isolated browser test and fixtures
- `backend/app/auth.py`
- `backend/app/main.py`
- `backend/tests/test_auth.py`
- `docs/admin-management.sql`
- `docs/admin-schema-inspection.sql`
- `docs/admin-management-setup.md`
- `docs/admin-management-report.md`

## Database and security

The proposed Supabase migration creates private access, audit, notification and
application-tracking tables with RLS. Narrow security-definer RPCs enforce
permissions, verified requests and audit writes. It adds a profile-role guard,
replaces the earlier named scheme-assets policies, and disables the old
allowlist promotion RPC if present.

The migration has **not been applied or tested against live Supabase**. No
connected Supabase schema inspection was available. Run the read-only
inspection queries and review existing policies and triggers before applying
the migration. See [setup](admin-management-setup.md) for bootstrap steps.
Existing broad permissive policies require separate review.

## Tests

- Frontend authentication UI test passed, including admin signup selection.
- Vite production build passed with a bundle-size warning.
- 20 backend unit/API tests passed, including suspended accounts and missing
  permissions. These use mocked authorization data.
- Chrome browser smoke test passed at 1440px and 390px with fixture RPCs.
  It exercises the mobile drawer and approval, rejection, suspension,
  reactivation, promotion, demotion and revocation dialogs.
- Live signup, OAuth, SQL/RLS enforcement, Storage operations and real database
  changes remain unverified. Application tracking is citizen-reported and does
  not submit applications to government portals.
