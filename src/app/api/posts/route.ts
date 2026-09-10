import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const MAX_LEN = 280;

function serializePost(post, currentUserId) {
  return {
    id: post.id,
    content: post.content,
    mediaUrl: post.mediaUrl,
    createdAt: post.createdAt,
    author: {
      handle: post.author.handle,
      displayName: post.author.displayName,
      avatarUrl: post.author.avatarUrl,
    },
    likeCount: post.likes.length,
    commentCount: post.comments.length,
    likedByMe: currentUserId
      ? post.likes.some((l) => l.userId === currentUserId)
      : false,
  };
}

// GET /api/posts?feed=following|foryou
export async function GET(req) {
  const user = await getCurrentUser();
  const { searchParams } = new URL(req.url);
  const feed = searchParams.get("feed") || "following";

  let authorFilter;
  if (feed === "foryou" || !user) {
    // "For you": everyone's posts (simplest MVP interpretation).
    authorFilter = {};
  } else {
    // Home timeline: reverse-chronological feed of followed accounts
    // (SQL: filter posts by followed IDs, ordered by created_at DESC),
    // plus the user's own posts so their timeline isn't empty.
    const follows = await prisma.follow.findMany({
      where: { followerId: user.id },
      select: { followingId: true },
    });
    const followedIds = follows.map((f) => f.followingId);
    authorFilter = { authorId: { in: [...followedIds, user.id] } };
  }

  const posts = await prisma.post.findMany({
    where: authorFilter,
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      author: true,
      likes: { select: { userId: true } },
      comments: { select: { id: true } },
    },
  });

  return NextResponse.json({
    posts: posts.map((p) => serializePost(p, user?.id)),
  });
}

// POST /api/posts  { content, mediaUrl? }
export async function POST(req) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "You must be signed in to post." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const content = body?.content?.trim();

  if (!content) {
    return NextResponse.json({ error: "Post content cannot be empty." }, { status: 400 });
  }
  if (content.length > MAX_LEN) {
    return NextResponse.json(
      { error: `Posts must be ${MAX_LEN} characters or fewer.` },
      { status: 400 }
    );
  }

  const post = await prisma.post.create({
    data: {
      content,
      mediaUrl: body?.mediaUrl || null,
      authorId: user.id,
    },
    include: {
      author: true,
      likes: { select: { userId: true } },
      comments: { select: { id: true } },
    },
  });

  return NextResponse.json({ post: serializePost(post, user.id) }, { status: 201 });
}