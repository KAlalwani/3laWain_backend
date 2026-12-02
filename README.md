# 3laWain backend

## Photo uploads

Event and activity forms accept JPEG, PNG, WebP, and GIF files (up to 5 MB per
file, 10 files per save). Uploaded files are stored in `backend/uploads` and
served from `/uploads`. Existing photo URLs can still be entered in the forms.

The upload directory is ignored by Git. Deployments using local uploads need a
persistent, writable disk mounted for this directory.
