# Admin management setup

The application now uses `admin_access` as the authority for administrator
permissions. Existing profile roles alone no longer grant access.

## Apply to the intended Supabase project

1. Back up your database. In the Supabase SQL Editor run
   `docs/admin-schema-inspection.sql` and review the results. The migration
   expects an existing `public.profiles` table with `id`, `full_name`, and
   `role` columns. Check other profile and Storage policies for overly broad
   access. Existing permissive Storage policies can still allow access.
2. Run `docs/admin-management.sql` as the project owner. This creates the
   access, notification, audit and self-reported application tracking tables,
   restricted RPCs, profile protections and Storage policies. It replaces
   the earlier named scheme-assets policies and disables the old
   `claim_approved_admin` endpoint if present.
3. Create and verify your own Supabase Auth account through the site.
   Find its UUID in Authentication → Users. In the SQL Editor, as project
   owner, run the following with that UUID substituted.

   ```sql
   select public.bootstrap_first_super_admin('YOUR-VERIFIED-USER-UUID'::uuid);
   ```

   The function is owner-only and refuses a second bootstrap. Existing
   administrators must request access and be approved by a Super Admin.
4. Sign out and back in. Open **Admin → Admin Approvals** to review requests.
   Super Admins can approve, reject, suspend, reactivate, revoke, promote,
   demote and assign ordinary administrator permissions.
5. Restart FastAPI and Vite. Keep the Supabase secret/service-role key out of
   frontend environment variables.

## Verification

Test with separate verified citizen and Super Admin accounts. Submit an
Admin signup request, check the pending page, approve or reject it, and
refresh the applicant's status. Verify suspended accounts cannot call admin
APIs or Storage operations. Check audit entries and notifications. Test
the navigation at mobile widths. Application tracking is self-reported and
does not submit government applications.

The SQL has not been run against a live Supabase project in this workspace.
Review existing schema, policies and triggers before deployment.
