# 0003. A JSON file store for build step 1

**Status:** Accepted for build step 1; to be replaced

State is held in one git-ignored JSON file (`.data/state.json`) so the admin can be built and tested with no infrastructure. It does not work on serverless hosting (read-only file system) and has no multi-user safety. Replace it with a database (Supabase is the likely choice, as for Atlas) before the pilot runs on live client work.
