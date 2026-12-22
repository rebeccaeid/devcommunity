# Technical defense notes

Short answers to the capstone's defense questions, each with the file that proves it. Read the file, then explain it in your own words.

**Why is this component a Server Component?**
`app/communities/[slug]/page.tsx` only reads data and renders it. On the server it can call the service directly, and none of its code is sent to the browser.

**Why does this component need `"use client"`?**
`components/communities/join-button.tsx` holds pending state and changes before the server answers. Every client file starts with a comment giving its reason.

**Why ISR, static or dynamic for this page?**
Two questions: is it the same for everyone, and may it be stale? `/about` has no data (static). An article is shared and rarely changes (ISR). `/dashboard` shows one person's drafts (dynamic). The root layout reads no cookies; if it did, every page would become dynamic.

**What happens to a cached page after an edit?**
`lib/revalidate.ts` marks each page that shows the post for regeneration, so the next visit gets the new version. If the post changed community, both community pages are refreshed.

**Why embed or reference?**
Tags are embedded: at most five short strings, always read with the post. Comments are referenced: no limit, paginated, written by many people. Members are in their own collection because an array on the community would grow forever.

**What query is this index helping?**
`{ community: 1, status: 1, publishedAt: -1 }` on posts serves "published posts in this community, newest first". The two equality fields narrow the range and the last one is already in sort order, so MongoDB doesn't sort in memory.

**Why both a unique index and a check when joining?**
There is no check. Two requests at once could both pass one. `joinCommunity` inserts and lets the unique index reject the second; the counter increases only after a successful insert.

**MongoDB, Atlas and Mongoose?**
MongoDB is the database. Atlas is the service that hosts it. Mongoose is the library in our code that defines schemas and sends queries.

**Is this Route Handler necessary?**
`POST /api/posts` is: a form in the browser needs an HTTP endpoint. The blog page doesn't use `GET /api/posts`; it calls `listPosts()` directly, because an HTTP request from the server to itself adds delay and nothing else.

**What if I call DELETE on somebody else's post?**
Signed out: 401. Signed in: `deletePost` loads the post, compares its author from the database with the user from the session, and returns 403. The post stays. `tests/posts.test.ts` covers this.

**Why validate again on the server?**
Anyone can send a request without using the form. The form's check is for speed, the server's is for safety. Both use the schema in `schemas/post.ts`, and unknown fields such as `author` are rejected.

**What does Auth.js do after OAuth succeeds?**
The provider redirects back with a one-time code. Auth.js exchanges it for the user's profile and runs our `jwt` callback in `auth.ts`. That finds or creates the user, and the id goes into an encrypted, HTTP-only cookie.

**Authentication or authorization?**
Authentication is `requireUser()` in `lib/session.ts`: who are you? Authorization is `lib/permissions.ts`: may you do this?

**Why 401 instead of 403?**
401 means we don't know who you are, so signing in may help. 403 means we do, and the answer is no. Someone else's draft returns 404, so its existence isn't revealed.

**Why isn't the role stored in the session cookie?**
The cookie would keep the old role until it expired. `getActor` reads the role from the database on each request, so removing an admin works immediately.

**Why aren't accounts linked by email?**
Whoever controls an address at one provider could then take over a profile created with the other. Accounts match on provider and provider id only.

**What changes between localhost and production?**
The database (Atlas), the OAuth callback URLs, the secrets (set in Vercel, not in a file), HTTPS-only cookies, and caching: `npm run dev` renders on every request, so check ISR with `npm run build && npm start`.

**What would you improve?**
Rate limiting. Also, a counter and its insert are two separate writes; if the server stopped between them the total would be off by one. A transaction would fix that at the cost of slower writes. The seed script shows how to recount.
