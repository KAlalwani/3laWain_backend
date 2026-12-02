# 3laWain backend

## Photo uploads

Event and activity forms accept JPEG, PNG, WebP, and GIF files (up to 5 MB per
file, 10 files per save). Uploaded files are stored in `backend/uploads` and
served from `/uploads`. Existing photo URLs can still be entered in the forms.

The upload directory is ignored by Git. Deployments using local uploads need a
persistent, writable disk mounted for this directory.

## Bahrain event demo data

The optional seed script adds the 2026-27 Bahrain event listings and linked
demo users, activities, locations, menu items, comments, plans, saves, and
ratings. Comments, plans, menu listings, and ratings are clearly marked as
sample content; they are not real attendee feedback or verified vendor prices.
The listings use public event announcements available when the seed was
prepared, so verify dates and schedules before reusing them in a later season.

Validate the records without connecting to MongoDB:

```sh
npm run seed:bahrain
```

Apply the idempotent upserts to a local development database:

```sh
npm run seed:bahrain -- --apply
```

Verify that all seed records are present without changing data:

```sh
npm run seed:bahrain -- --verify --allow-remote
```

The script refuses to write to a non-local MongoDB unless
`--allow-remote` is also supplied. Only use that flag after confirming the
configured database is a development database. It never deletes existing
records. The seeded users are named `demo_bahrain_01` through
`demo_bahrain_05`; set `SEED_DEMO_PASSWORD` in the local environment if they
should be login-capable.

Sources:

- [Hawa Al Manama](https://www.bahrain.com/en/hawa-al-manama)
- [Muharraq Nights](https://www.bahrain.com/en/muharraq-nights-2026) and
  [programme](https://www.bahrain.com/en/muharraq-nights-program)
- [Wonder Festival by Wen W Bkm](https://www.bahrain.com/en/wonder-festival-by-wen-w-bkm)
- [Bahrain Farmers' Market season announcement](https://www.gdnonline.com/Details/1414231/Bahrains-popular-Farmers-Market-set-to-return)
- [The Avenues Bahrain Winter Village announcement](https://www.bizbahrain.com/the-avenues-bahrain-launches-winter-village-for-its-third-consecutive-year-amid-a-festive-winter-atmosphere/)
