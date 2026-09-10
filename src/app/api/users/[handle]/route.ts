import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(_req, { params }) {
  const viewer = await getCurrentUser();

  const user = await prisma.user.findUnique({
    where: { handle: params.handle },
    include: {
      posts: {
        orderBy: { createdAt: "desc" },
        include: {
          likes: { select: { userId: true } },
          comments: { select: { id: true } },
        },
      },
      _count: { select: { followers: true, following: true } },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  let isFollowedByMe = false;
  if (viewer && viewer.id !== user.id) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: viewer.id, followingId: user.id } },
    });
    isFollowedByMe = !!follow;
  }

  return NextResponse.json({
    user: {
      handle: user.handle,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      followerCount: user._count.followers,
      followingCount: user._count.following,
      isMe: viewer?.id === user.id,
      isFollowedByMe,
      posts: user.posts.map((p) => ({
        id: p.id,
        content: p.content,
        mediaUrl: p.mediaUrl,
        createdAt: p.createdAt,
        likeCount: p.likes.length,
        commentCount: p.comments.length,
        likedByMe: viewer ? p.likes.some((l) => l.userId === viewer.id) : false,
        author: {
          handle: user.handle,
          displayName: user.displayName,
          avatarUrl: user.avatarUrl,
        },
      })),
    },
  });
}