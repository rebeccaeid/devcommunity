# DevCommunity

A platform where developers join communities, publish technical posts in Markdown, and find content by topic. Built as the TechTalks Full-Stack Bootcamp capstone.

**Live site:** [devcommunity-kappa.vercel.app](https://devcommunity-kappa.vercel.app)

## What it does

- **Guests** browse communities, blogs, topics and developers, and search all of them.
- **Signed-in developers** (GitHub or Google) write posts with drafts and a live preview, join communities, comment, bookmark, and edit a public profile.
- **Authors** are the only ones who can edit their posts. Admins can remove posts and comments, but not rewrite them.

## Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | MongoDB Atlas through Mongoose 9 |
| Authentication | Auth.js v5 with GitHub and Google, encrypted JWT session cookie |
| Validation | Zod 4, shared by forms and server |
| Styling | Tailwind CSS 4 with a small set of design tokens |
| Tests | Vitest against a real, temporary MongoDB |

## Run it locally

You need Node.js 20.19 or newer.

```bash
npm install
cp .env.example .env.local     # then fill it in, see below
npm run seed                   # communities and sample posts
npm run dev                    # http://localhost:3000
```

### Environment variables

| Name | What it is |
| --- | --- |
| `MONGODB_URI` | Atlas connection string, including the database name |
| `AUTH_SECRET` | Encrypts the session cookie. Generate one with `node -e "console.log(require('crypto').randomBytes(33).toString('base64'))"` |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub OAuth app credentials |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google OAuth client credentials |

`.env.local` is ignored by Git. Only `.env.example`, which has no values, is committed.

### Without an Atlas account

`npm run db:local` runs MongoDB on your machine and prints the `MONGODB_URI` to use. Leave it running in its own terminal. The first run on a new computer downloads MongoDB (about 600 MB).

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve the build |
| `npm test` | Tests for validation, ownership and data rules |
| `npm run lint` / `npm run typecheck` | Static checks |
| `npm run seed` | Add starting data. Repeatable, never deletes. Add `-- --communities` to skip the sample posts |
| `npm run db:local` | Local MongoDB |

## Architecture

```
app/          routes, Route Handlers, loading / error / not-found boundaries
components/   UI, grouped by feature; "use client" files state why they need it
lib/services/ all queries and business rules
lib/          database connection, session, permissions, HTTP helpers
models/       Mongoose models and indexes
schemas/      Zod schemas
scripts/      seed and local database
tests/        Vitest
```

A write goes through the same steps every time:

```
browser form          Zod check for quick feedback
  -> Route Handler    who is this? (401)   is the input valid? (400)
    -> service        does it exist? (404)   may they do it? (403)   write
  -> revalidatePath   refresh the cached pages that show it
```

Pages call services directly. The HTTP API is for code running in the browser.

### Rendering

| Route | Strategy | Reason |
| --- | --- | --- |
| `/about` | Static | No data |
| `/`, `/topics`, `/communities/[slug]` | ISR, 5 min | Same for everyone; refreshed on demand after writes |
| `/profile/[username]` | ISR, 10 min | Public; refreshed when the owner saves settings |
| `/blogs/[slug]` | ISR, 1 hour | Changes only when its author edits it, which refreshes it at once |
| `/blogs`, `/communities`, `/developers`, `/search` | Dynamic | Depend on the query string |
| `/dashboard`, `/bookmarks`, `/settings`, `/create`, `/blogs/[slug]/edit` | Dynamic | Depend on the signed-in user |

Cached pages are identical for everyone, so they can't show who is signed in. The browser asks `GET /api/me` once per page load, and the join, bookmark and edit buttons use the answer.

### Data model

| Collection | Notes |
| --- | --- |
| `users` | OAuth accounts embedded: few, and only read with the user |
| `communities` | Topics embedded. Members are not, because the list can grow without limit |
| `memberships` | One document per user and community, unique together |
| `posts` | References author and community; tags embedded |
| `comments` | Referenced and paginated |
| `bookmarks` | One document per user and post, unique together |

`memberCount`, `commentCount` and `bookmarkCount` are cached totals. Each index in `models/` has a comment naming the query it serves.

### API

| Endpoint | Purpose | Success |
| --- | --- | --- |
| `GET /api/posts?search=&community=&topic=&author=&sort=&page=&limit=` | List posts | 200 |
| `POST /api/posts` | Create a post | 201 |
| `GET /api/posts/[id]` | Read a post; drafts only for their author | 200 |
| `PATCH` / `DELETE /api/posts/[id]` | Edit (author) / delete (author or admin) | 200 / 204 |
| `GET` / `POST /api/posts/[id]/comments` | Read / add comments | 200 / 201 |
| `DELETE /api/comments/[id]` | Delete a comment (its author or admin) | 204 |
| `POST` / `DELETE /api/posts/[id]/bookmark` | Save / remove | 201 / 200 |
| `GET /api/communities?search=&topic=&page=` | List communities | 200 |
| `POST` / `DELETE /api/communities/[id]/join` | Join / leave | 201 / 200 |
| `GET /api/search?q=&page=` | Search everything | 200 |
| `GET` / `PATCH /api/me` | Current viewer / update own profile | 200 |

Errors share one shape: `{ "error": { "code", "message", "fields"? } }`.

## Deploy

1. **Atlas:** create a free cluster and a database user. Under Network Access allow `0.0.0.0/0`, because Vercel has no fixed IP addresses; the password is what protects the database, so make it long and random.
2. **Seed:** put the Atlas URI in `.env.local` and run `npm run seed`.
3. **Vercel:** import the GitHub repository and add every environment variable above **before the first deploy**. The build reads the database to prepare the ISR pages.
4. **OAuth:** register the production callback URLs.
   - GitHub: `https://YOUR-DOMAIN/api/auth/callback/github`. Add it as a second redirect URI on the same OAuth app.
   - Google: `https://YOUR-DOMAIN/api/auth/callback/google`. Add it to the same client, next to the local URL.
5. Redeploy after changing any environment variable.

To make someone an admin, set `role` to `"admin"` on their document in Atlas. There is no way to do it through the site.

## Known limits

- Search matches whole words in posts, not parts of words.
- GitHub and Google sign-ins create separate accounts, even with the same email address.
- There is no rate limiting yet. A public launch would need it on comments and posts.
