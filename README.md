# 3laWain - Backend

## Overview

REST API for 3laWain ("على وين", _where to?_), an app for discovering events, exploring their activities and menus, and building and sharing visit plans. It handles authentication, data, and photo uploads for the [3laWain frontend](https://github.com/KAlalwani/3laWain_frontend).

## Technologies Used

- Node.js and Express
- MongoDB and Mongoose
- JSON Web Token (JWT) and bcrypt
- Multer for photo uploads
- CORS, Morgan, and dotenv
- Nodemon

## Getting Started

You need a recent version of Node.js and a MongoDB database.

1. Clone the repository and install the dependencies:

   ```sh
   git clone https://github.com/KAlalwani/3laWain_backend.git
   cd 3laWain_backend
   npm install
   ```

2. Create a `.env` file:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   PORT=3000
   CLIENT_URL=http://localhost:5173
   ```

3. Start the server:

   ```sh
   npm run dev
   ```

New accounts have the `user` role. To create an admin, change the user's `role` to `admin` in the database.

## User Stories

**As a visitor, I want to:**

- view events, activities, menus, plans, and comments.
- create an account and sign in.

**As a user, I want to:**

- save and rate events and plans.
- create, edit, and delete my own plans.
- create, edit, and delete my own comments.
- retrieve my saved events, saved plans, plans, and comments.

**As an admin, I want to:**

- manage events, activities, locations, and menu items.
- upload photos for events and activities.
- delete any plan or comment.

## Database Design

| Model      | Main fields                                                                                          | References                                        |
| ---------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| User       | username, hashedPassword, role                                                                       | -                                                 |
| Event      | title, description, startDate, endDate, startTime, endTime, price, priceLabel, accommodations, photo | Location (many), Activity (many)                  |
| Location   | name, gps, instructions                                                                              | -                                                 |
| Activity   | name, startDate, endDate, startTime, endTime, location, category, photo                              | Item (many, as `menu`)                            |
| Item       | name, description, price, isPopular                                                                  | -                                                 |
| Comment    | description, stars                                                                                   | User (owner), Activity                            |
| Plan       | descriptions                                                                                         | Event (`oneEvent`), Activity (many), User (owner) |
| EventSave  | -                                                                                                    | Event, User (owner)                               |
| EventStars | stars                                                                                                | Event, User (owner)                               |
| PlanSave   | -                                                                                                    | Plan, User (owner)                                |
| PlanStars  | stars                                                                                                | Plan, User (owner)                                |

A user can save or rate each event and plan only once.

![ERD](./ERD-3laWain.drawio.png)

## Routes

Protected routes need an `Authorization: Bearer <token>` header.

### Auth

| Method | Route           | Description             | Access    |
| ------ | --------------- | ----------------------- | --------- |
| POST   | `/auth/sign-up` | Create an account       | Public    |
| POST   | `/auth/sign-in` | Sign in and get a token | Public    |
| GET    | `/auth/me`      | Get the current user    | Signed in |

### Events

| Method | Route                         | Description          | Access    |
| ------ | ----------------------------- | -------------------- | --------- |
| GET    | `/events`                     | List all events      | Public    |
| POST   | `/events`                     | Create event         | Admin     |
| GET    | `/events/:eventId`            | View event           | Public    |
| PUT    | `/events/:eventId`            | Update event         | Admin     |
| DELETE | `/events/:eventId`            | Delete event         | Admin     |
| POST   | `/events/:eventId/save`       | Save event           | User      |
| DELETE | `/events/:eventId/save`       | Unsave event         | Signed in |
| POST   | `/events/:eventId/stars`      | Rate event           | User      |
| PUT    | `/events/:eventId/stars`      | Update event rating  | User      |
| GET    | `/events/:eventId/stars/mine` | Get my event rating  | Signed in |
| GET    | `/events/saved`               | List my saved events | Signed in |
| GET    | `/events/saved-plans`         | List my saved plans  | Signed in |
| GET    | `/events/my-plans`            | List my plans        | Signed in |
| GET    | `/events/my-comments`         | List my comments     | Signed in |

### Locations

Base route: `/events/:eventId/locations`

| Method | Route                 | Description                           | Access |
| ------ | --------------------- | ------------------------------------- | ------ |
| GET    | `/`                   | List event locations                  | Public |
| POST   | `/`                   | Create location                       | Admin  |
| GET    | `/available`          | List available existing locations     | Public |
| POST   | `/attach/:locationId` | Add an existing location to the event | Admin  |
| GET    | `/:locationId`        | View location                         | Public |
| PUT    | `/:locationId`        | Update location                       | Admin  |
| DELETE | `/:locationId`        | Delete location                       | Admin  |

### Activities

Base route: `/events/:eventId/activities`

| Method | Route          | Description           | Access |
| ------ | -------------- | --------------------- | ------ |
| GET    | `/`            | List event activities | Public |
| POST   | `/`            | Create activity       | Admin  |
| GET    | `/:activityId` | View activity         | Public |
| PUT    | `/:activityId` | Update activity       | Admin  |
| DELETE | `/:activityId` | Delete activity       | Admin  |

### Menu Items

Base route: `/events/:eventId/activities/:activityId/items`

| Method | Route      | Description      | Access |
| ------ | ---------- | ---------------- | ------ |
| GET    | `/`        | List menu items  | Public |
| POST   | `/`        | Create menu item | Admin  |
| GET    | `/:itemId` | View menu item   | Public |
| PUT    | `/:itemId` | Update menu item | Admin  |
| DELETE | `/:itemId` | Delete menu item | Admin  |

### Comments

Base route: `/events/:eventId/activities/:activityId/comments`

| Method | Route         | Description            | Access         |
| ------ | ------------- | ---------------------- | -------------- |
| GET    | `/`           | List activity comments | Public         |
| POST   | `/`           | Create comment         | User           |
| GET    | `/:commentId` | View comment           | Public         |
| PUT    | `/:commentId` | Update comment         | Owner          |
| DELETE | `/:commentId` | Delete comment         | Owner or admin |

### Plans

Base route: `/events/:eventId/plans`

| Method | Route                 | Description                 | Access         |
| ------ | --------------------- | --------------------------- | -------------- |
| GET    | `/`                   | List event plans            | Public         |
| POST   | `/`                   | Create plan                 | User           |
| GET    | `/mine`               | List my plans for the event | Signed in      |
| GET    | `/:planId`            | View plan                   | Public         |
| PUT    | `/:planId`            | Update plan                 | Owner          |
| DELETE | `/:planId`            | Delete plan                 | Owner or admin |
| POST   | `/:planId/save`       | Save plan                   | User           |
| DELETE | `/:planId/save`       | Unsave plan                 | Signed in      |
| POST   | `/:planId/stars`      | Rate plan                   | User           |
| PUT    | `/:planId/stars`      | Update plan rating          | User           |
| GET    | `/:planId/stars/mine` | Get my plan rating          | Signed in      |

## Features

- JWT authentication with hashed passwords
- Admin and user roles, with ownership checks on plans and comments
- CRUD for events, activities, locations, menu items, plans, and comments
- Saving and star ratings for events and plans
- Photo uploads with custom ordering

### Photo uploads

Event and activity routes accept up to 10 JPEG, PNG, WebP, or GIF files, 20 MB each, in the `photos` field. Files are stored in `uploads` and served from `/uploads`, so deployments need a persistent, writable disk for this directory.

## Future Enhancements

- Search, filtering, and pagination for events
- Password reset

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

## Credits

- Team: Nawraa Ahmed, Hajar Alsaleh, and Zainab Alalwani
