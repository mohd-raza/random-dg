import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateStreak } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    const where = {
      userId: session.user.id,
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { content: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const [entries, total] = await Promise.all([
      prisma.entry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.entry.count({ where }),
    ]);

    return NextResponse.json({
      entries,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching entries:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, content, mood } = await request.json();

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    if (mood < 1 || mood > 10) {
      return NextResponse.json(
        { error: "Mood must be between 1 and 10" },
        { status: 400 }
      );
    }

    // Create the entry
    const entry = await prisma.entry.create({
      data: {
        title: title?.trim() || null,
        content: content.trim(),
        mood,
        userId: session.user.id,
      },
    });

    // Update streak
    await updateStreak(session.user.id);

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error("Error creating entry:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function updateStreak(userId: string) {
  try {
    const entries = await prisma.entry.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    const currentStreak = calculateStreak(entries);

    const existingStreak = await prisma.streak.findUnique({
      where: { userId },
    });

    const longestStreak = existingStreak
      ? Math.max(existingStreak.longestStreak, currentStreak)
      : currentStreak;

    await prisma.streak.upsert({
      where: { userId },
      update: {
        currentStreak,
        longestStreak,
        lastEntry: new Date(),
      },
      create: {
        userId,
        currentStreak,
        longestStreak,
        lastEntry: new Date(),
      },
    });
  } catch (error) {
    console.error("Error updating streak:", error);
  }
}
