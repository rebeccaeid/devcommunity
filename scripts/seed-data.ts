/** Sample content. Every account here is fictional and says so on its profile. */

export const sampleUsers = [
  { username: "sample-maya", name: "Maya Haddad", headline: "Frontend developer", skills: ["React", "TypeScript", "CSS"] },
  { username: "sample-omar", name: "Omar Nassar", headline: "Backend developer", skills: ["PHP", "Laravel", "MySQL"] },
  { username: "sample-lina", name: "Lina Farah", headline: "Full-stack developer", skills: ["Next.js", "MongoDB", "Node.js"] },
];

export const sampleCommunities = [
  { slug: "react", name: "React", mark: "Re", color: "#6cc7e6", description: "Components, hooks and state, from first render to production.", topics: ["react", "hooks", "performance"] },
  { slug: "nextjs", name: "Next.js", mark: "Nx", color: "#d5dcdc", description: "The App Router, rendering strategies and full-stack React.", topics: ["nextjs", "caching", "server-components"] },
  { slug: "typescript", name: "TypeScript", mark: "TS", color: "#7eaef0", description: "Types that catch real mistakes without getting in the way.", topics: ["typescript", "validation", "tooling"] },
  { slug: "javascript", name: "JavaScript", mark: "JS", color: "#e8d25f", description: "The language itself, in the browser and on the server.", topics: ["javascript", "async", "nodejs"] },
  { slug: "laravel", name: "Laravel", mark: "La", color: "#f28b7d", description: "Eloquent, queues and well-organised PHP applications.", topics: ["laravel", "php", "eloquent"] },
  { slug: "php", name: "PHP", mark: "Ph", color: "#b3a7ea", description: "Modern PHP: typed, tested and faster than its reputation.", topics: ["php", "testing", "tooling"] },
];

type SamplePost = { title: string; community: string; author: string; tags: string[]; excerpt: string; content: string };

const code = (language: string, source: string) => `\n\n\`\`\`${language}\n${source}\n\`\`\`\n\n`;

export const samplePosts: SamplePost[] = [
  {
    title: "Keep the client boundary small",
    community: "nextjs", author: "sample-lina", tags: ["nextjs", "server-components", "react"],
    excerpt: "One interactive button doesn’t need an interactive page. Where to put “use client”, and what it costs when it sits too high.",
    content: `A page with one interactive button is still mostly text. Marking the whole page as a Client Component sends all of its code to the browser and rules out querying the database while it renders.

## Push it down

Move only the interactive part into its own file:${code("tsx", `// page.tsx is a Server Component
export default async function Page() {
  const community = await getCommunity();
  return (
    <>
      <h1>{community.name}</h1>
      <JoinButton communityId={community.id} />
    </>
  );
}`)}Only \`JoinButton\` needs the directive, because only it holds state.

## Children stay on the server

A Client Component can wrap server-rendered content passed as \`children\`. A context provider in the root layout does **not** turn every page into client code.

The question I ask for each directive: which browser feature or piece of state needs this? If I have no answer, I remove it.`,
  },
  {
    title: "Choosing between static, ISR and dynamic rendering",
    community: "nextjs", author: "sample-lina", tags: ["nextjs", "caching", "performance"],
    excerpt: "Two questions decide the rendering strategy for almost every page: who is it for, and how stale may it be?",
    content: `I decide with two questions.

1. Is the page the same for everyone?
2. If it is, how out of date may it be?

| Page | Same for all? | May be stale? | Strategy |
| --- | --- | --- | --- |
| About | Yes | Until the next deploy | Static |
| Article | Yes | A while | ISR |
| Dashboard | No | No | Dynamic |

## Time and events work together

A timer alone means an author edits a post and still sees the old one. Refreshing on demand after a write fixes that:${code("ts", `await updatePost(id, input);
revalidatePath(\`/blogs/\${slug}\`);`)}The timer then becomes a safety net for changes you forgot to handle.

One cookie read in the root layout makes every page dynamic, so keep the session out of it.`,
  },
  {
    title: "When useEffect is the wrong tool",
    community: "react", author: "sample-maya", tags: ["react", "hooks"],
    excerpt: "If a value can be calculated from props or state, calculate it. An effect only adds a second render and a chance to be out of sync.",
    content: `Effects connect React to something outside it: a subscription, a timer, the DOM. Deriving one value from another isn’t that.${code("tsx", `// Renders twice, and is briefly wrong
const [fullName, setFullName] = useState("");
useEffect(() => {
  setFullName(first + " " + last);
}, [first, last]);

// Always right
const fullName = first + " " + last;`)}## Events belong in handlers

If something should happen *because the user clicked*, put it in the click handler. An effect only knows that state changed, not why.

## What’s left

Effects still suit browser subscriptions and data that must be fetched after the page appears. Return a clean-up function each time.`,
  },
  {
    title: "Optimistic updates that recover from failure",
    community: "react", author: "sample-maya", tags: ["react", "performance", "hooks"],
    excerpt: "Showing the result before the server answers makes an app feel quick. The rollback is the part people forget.",
    content: `When someone taps a bookmark, the likely outcome is success, so show it immediately. Then plan for the other outcome.${code("ts", `setSaved(true);
try {
  await save(postId);
} catch {
  setSaved(false);
  setError("Couldn't save this post.");
}`)}Three rules I follow:

- Restore the previous state on failure, and say what happened.
- Disable the control while the request runs, so two clicks can’t race.
- Skip optimism for anything destructive. Deleting should wait for the server.`,
  },
  {
    title: "TypeScript stops at the network",
    community: "typescript", author: "sample-lina", tags: ["typescript", "validation", "zod"],
    excerpt: "A type annotation on a request body is a promise nobody checked. Parse the input where it enters your program.",
    content: `This compiles and checks nothing:${code("ts", `const body = (await request.json()) as CreatePost;`)}Types are erased before the code runs. Whatever the client sent is now labelled \`CreatePost\`.

## Parse at the boundary${code("ts", `const schema = z.strictObject({
  title: z.string().trim().min(8),
});
const input = schema.parse(await request.json());`)}Use \`input\` from here on, never the raw body. A strict object also rejects unknown keys, so nobody can slip in an \`authorId\`.

Running the same schema in the form gives faster feedback. It adds no security, because a request can be sent without the form.`,
  },
  {
    title: "Discriminated unions for request state",
    community: "typescript", author: "sample-maya", tags: ["typescript", "react"],
    excerpt: "Three booleans allow eight combinations and most are nonsense. A union allows only the states that can happen.",
    content: `With \`isLoading\`, \`error\` and \`data\` as separate fields, nothing stops all three from being set. Describe the real states instead:${code("ts", `type State<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };`)}After checking \`status\`, the compiler knows which fields exist:${code("ts", `if (state.status === "ready") {
  render(state.data);
}`)}Adding a new state later makes the compiler point at every \`switch\` that needs updating, as long as you check for \`never\` in the default case.`,
  },
  {
    title: "Run independent requests at the same time",
    community: "javascript", author: "sample-omar", tags: ["javascript", "async", "performance"],
    excerpt: "Two awaits in a row wait twice. Promise.all helps when neither request needs the other’s answer.",
    content: `If each call takes 200 ms, this takes 400:${code("js", `const user = await getUser(id);
const posts = await getPosts(id);`)}Neither needs the other, so start both:${code("js", `const [user, posts] = await Promise.all([
  getUser(id),
  getPosts(id),
]);`)}## When one may fail

\`Promise.all\` rejects as soon as one promise does. If the page is still useful without the posts, use \`Promise.allSettled\` and check each result.

Keep them in sequence when the second call needs data from the first.`,
  },
  {
    title: "Closures explained with a counter",
    community: "javascript", author: "sample-maya", tags: ["javascript", "fundamentals"],
    excerpt: "A function remembers the variables around it, even after the outer function has returned. That one idea explains a lot.",
    content: `${code("js", `function createCounter() {
  let count = 0;
  return () => ++count;
}

const next = createCounter();
next(); // 1
next(); // 2`)}\`createCounter\` has finished, yet \`count\` is still there, because the returned function refers to it. Nothing else can reach it.

Call \`createCounter\` again and you get a second, separate \`count\`.

## Where it bites

In React, a handler created during a render sees that render’s values. A timer that logs \`count\` after three seconds logs the value from when it was created.`,
  },
  {
    title: "Fixing the N+1 query in Eloquent",
    community: "laravel", author: "sample-omar", tags: ["laravel", "eloquent", "performance"],
    excerpt: "A loop that looks harmless can run a query per row. Eager loading turns a hundred queries into two.",
    content: `This runs one query for the posts, then one more for each author:${code("php", `$posts = Post::all();

foreach ($posts as $post) {
    echo $post->author->name;
}`)}Ask for the relation up front:${code("php", `$posts = Post::with('author')->get();`)}Now there are two queries, however many posts there are.

## Catch it early${code("php", `Model::preventLazyLoading(! app()->isProduction());`)}With this in a service provider, lazy loading throws an exception during development, long before a slow page tells you.`,
  },
  {
    title: "Move slow work into a Laravel queue",
    community: "laravel", author: "sample-omar", tags: ["laravel", "php", "queues"],
    excerpt: "Nobody should wait on a mail server to see a confirmation page. Queue the job and answer the request.",
    content: `Sending an email can take seconds. Dispatch it as a job and return straight away:${code("php", `SendWelcomeEmail::dispatch($user);`)}## Write jobs that can run twice

A worker may stop after sending the email but before marking the job done, and the job then runs again. Record that the work happened and check for it first.

## Set limits${code("php", `public int $tries = 3;
public int $backoff = 30;`)}After three attempts the job moves to the failed jobs table, where you can inspect it and retry.`,
  },
  {
    title: "Typed properties and enums in modern PHP",
    community: "php", author: "sample-omar", tags: ["php", "tooling"],
    excerpt: "Constructor promotion, readonly properties and enums remove most of the boilerplate people remember from older PHP.",
    content: `A small value object used to need a dozen lines. Now:${code("php", `enum Status: string
{
    case Draft = 'draft';
    case Published = 'published';
}

final class Post
{
    public function __construct(
        public readonly string $title,
        public readonly Status $status = Status::Draft,
    ) {}
}`)}\`readonly\` means a property is set once. The enum means a status can’t be a misspelt string.

Add \`declare(strict_types=1);\` at the top of each file so \`"5"\` isn’t quietly turned into \`5\`.`,
  },
  {
    title: "Embed or reference: modelling comments in MongoDB",
    community: "javascript", author: "sample-lina", tags: ["mongodb", "data-modeling", "nodejs"],
    excerpt: "Nested documents are convenient until they grow. How I decide where a relationship lives, using comments as the example.",
    content: `I ask four questions about the related data.

- Is it always read together with its parent?
- Does it have a natural upper limit?
- Is it shared by other documents?
- Who writes to it, and how often?

Tags pass easily: a handful of short strings, always shown with the post. **Embed.**

Comments don’t. A popular post can collect thousands, readers see ten at a time, and many people write at once. MongoDB also limits a document to 16 MB. **Reference.**${code("js", `commentSchema.index({ post: 1, createdAt: -1 });`)}That index serves the one query the page makes: the newest comments on this post.`,
  },
  {
    title: "Write the test that would have caught the bug",
    community: "php", author: "sample-omar", tags: ["php", "testing"],
    excerpt: "Before fixing a bug, reproduce it in a test. You learn whether you understood it, and it can’t quietly return.",
    content: `The order matters:

1. Write a test that fails because of the bug.
2. Fix the code.
3. Watch the test pass.${code("php", `public function test_guest_cannot_delete_a_post(): void
{
    $post = Post::factory()->create();

    $this->deleteJson("/api/posts/{$post->id}")
        ->assertUnauthorized();

    $this->assertModelExists($post);
}`)}If the test passes before the fix, you haven’t found the bug yet. That is the most useful thing it can tell you.

Note the last assertion. Checking the status code alone would miss an endpoint that deletes first and complains afterwards.`,
  },
];

export const sampleComments = [
  { post: 0, author: "sample-maya", body: "The point about children staying on the server cleared up a lot for me. I had been avoiding providers for no reason." },
  { post: 0, author: "sample-omar", body: "Good rule. I went through a project with that question and removed about half of the directives." },
  { post: 4, author: "sample-omar", body: "strictObject is a nice default for request bodies." },
  { post: 8, author: "sample-lina", body: "preventLazyLoading should be in every new project." },
];
