/**
 * Adds the starting communities and sample posts. Safe to repeat: anything that
 * already exists is left alone, and nothing is ever deleted.
 *   npm run seed                    uses .env.local
 *   npm run seed -- --communities   communities only, without sample posts
 */
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { readingMinutes, slugify } from "@/lib/text";
import { Bookmark, Comment, Community, Membership, Post, User } from "@/models";
import { sampleComments, sampleCommunities, samplePosts, sampleUsers } from "./seed-data";

const DAY = 24 * 60 * 60 * 1000;

async function main() {
  await connectToDatabase();
  await Promise.all([User, Community, Membership, Post, Comment, Bookmark].map((model) => model.init()));

  const userIds = new Map<string, mongoose.Types.ObjectId>();
  for (const user of sampleUsers) {
    const saved = await User.findOneAndUpdate(
      { username: user.username },
      { $setOnInsert: { ...user, bio: "Sample account with example posts." } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    userIds.set(user.username, saved._id);
  }
  const owner = userIds.get("sample-lina")!;

  const communityIds = new Map<string, mongoose.Types.ObjectId>();
  for (const community of sampleCommunities) {
    const saved = await Community.findOneAndUpdate(
      { slug: community.slug },
      { $setOnInsert: { ...community, createdBy: owner } },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
    );
    communityIds.set(community.slug, saved._id);
  }

  if (!process.argv.includes("--communities")) {
    const postIds: mongoose.Types.ObjectId[] = [];
    for (const [index, post] of samplePosts.entries()) {
      const slug = slugify(post.title);
      const community = communityIds.get(post.community)!;
      const author = userIds.get(post.author)!;
      const saved = await Post.findOneAndUpdate(
        { slug },
        {
          $setOnInsert: {
            slug,
            title: post.title,
            excerpt: post.excerpt,
            content: post.content.trim(),
            tags: post.tags,
            community,
            author,
            status: "published",
            publishedAt: new Date(Date.now() - (index + 1) * 2 * DAY),
            readingMinutes: readingMinutes(post.content),
          },
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
      );
      postIds.push(saved._id);
      await Membership.updateOne({ user: author, community }, { $setOnInsert: { user: author, community } }, { upsert: true });
    }
    for (const comment of sampleComments) {
      const key = { post: postIds[comment.post], author: userIds.get(comment.author)!, body: comment.body };
      await Comment.updateOne(key, { $setOnInsert: key }, { upsert: true });
    }
    // Totals are recounted from the source, so they are right after any number of runs.
    for (const post of postIds) {
      await Post.updateOne({ _id: post }, { commentCount: await Comment.countDocuments({ post }) }, { timestamps: false });
    }
  }
  for (const community of communityIds.values()) {
    await Community.updateOne({ _id: community }, { memberCount: await Membership.countDocuments({ community }) });
  }

  console.log(`Ready: ${await Community.countDocuments()} communities, ${await Post.countDocuments()} posts.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
