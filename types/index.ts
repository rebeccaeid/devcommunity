/** Plain, serialisable shapes that cross from the data layer to components and JSON. */
export type AuthorSummary = { id: string; name: string; username: string; image: string };

export type CommunitySummary = { id: string; name: string; slug: string; mark: string; color: string };

export type CommunityCardData = CommunitySummary & {
  description: string;
  topics: string[];
  memberCount: number;
};

export type PostCardData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
  readingMinutes: number;
  commentCount: number;
  author: AuthorSummary;
  community: CommunitySummary;
};

export type PostDetail = PostCardData & { content: string };

export type CommentData = { id: string; body: string; createdAt: string; author: AuthorSummary };

export type DeveloperCardData = AuthorSummary & { headline: string; skills: string[]; joinedAt: string };

export type DeveloperProfile = DeveloperCardData & { bio: string; location: string; website: string };

export type TopicCount = { topic: string; count: number };

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Viewer = {
  user: { id: string; name: string; username: string; image: string; role: "user" | "admin" } | null;
  joinedCommunityIds: string[];
  savedPostIds: string[];
};
