# Scheme image integration

The supplied sheet is a 1536 × 1024 image containing 40 labeled illustrations.
The review list is in [scheme-image-review.csv](scheme-image-review.csv). Its IDs
refer to the local SQLite database inspected during development. They are
**candidates**, not verified IDs in a remote PostgreSQL database. Several labels
have no exact match. Review the list before assigning any images. Do not use
the candidate IDs against another database without checking its records.

## Review the artwork

From the project root, with Pillow installed, run

```powershell
.\.venv\Scripts\python.exe scripts/extract_scheme_icons.py "C:\Users\DELL\Downloads\Andhra Pradesh & Telangana Welfare Schemes.png"
```

This writes lossless WebP crops and a review manifest into a temporary folder.
It does not upload, change the database, or create a permanent frontend image
source. Review the crops before uploading. Delete the temporary folder when
finished.

## Connect the existing project

1. Configure the backend with the existing PostgreSQL `DATABASE_URL`,
   `SUPABASE_URL` and `SUPABASE_ANON_KEY` (the publishable/anon key). Keep these
   in the server environment. Install `requirements-postgres.txt` and
   `requirements.txt`. Never put a database password or secret/service-role
   key in a Vite variable.
2. Check the target database and approve the image-to-record mapping. The
   application must use that same database. After approval, apply migration
   `0002` if needed using Alembic. For a database not managed by Alembic, review
   and apply `ALTER TABLE public.schemes ADD COLUMN IF NOT EXISTS image_url text;`
   in the Supabase SQL editor instead. Do not run the initial migration on an
   existing unmanaged database.
3. Check that the existing `scheme-assets` bucket is public if permanent
   public URLs are desired. This implementation does not change its visibility.
   Review [the proposed Storage policies](scheme-assets-policies.sql) and all
   existing policies before applying them. Public bucket URLs can be read by
   anyone. Ensure citizens cannot modify their own profile role or any other
   user's role. Existing permissive policies can also grant access.
4. If the app uses its default SQLite database, the same image URL column can
   be added after reviewing the mapping with
   `python -m scripts.migrate_scheme_images --apply` from the project root.
   Without `--apply` the command only inspects the database. Set the backend
   Supabase URL and publishable key in its environment before starting it.
5. Sign in as a verified administrator and open Admin → Manage schemes. Under
   **Import from the supplied scheme sheet**, select the sheet layout and PNG.
   For the new `Andhra & Telangana Schemes Infographic.png`, keep the
   **Andhra & Telangana Schemes Infographic** layout selected. Review
   the destination for each crop, check only confirmed matches, and select
   **Upload selected images**. You can also upload individual images above.
   The server checks the administrator's stored profile role and uses that
   user's token for Storage operations. Storage RLS must permit the operation.
6. Verify the public URL on another device and check the directory and details.
   Replacements use a new object path. Old objects are retained when replaced
   so a failed replacement cannot destroy the previous image. Review unused
   objects in Storage before removing them.

The admin interface supports removal. It unlinks the URL and attempts to
delete objects created by this integration for the selected scheme. External
URLs and objects belonging to other schemes are never deleted. A cleanup
failure is reported in the interface.
