import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const streak = await prisma.streak.findUnique({
      where: { userId: session.user.id },
    });

    if (!streak) {
      return NextResponse.json({
        currentStreak: 0,
        longestStreak: 0,
        lastEntry: null,
      });
    }

    return NextResponse.json(streak);
  } catch (error) {
    console.error("Error fetching streak:", error);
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

    const entries = await prisma.entry.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: { createdAt: true },
    });

    // Calculate current streak
    let currentStreak = 0;
    if (entries.length > 0) {
      const now = new Date();
      let checkDate = new Date(now);
      checkDate.setHours(0, 0, 0, 0);

      for (const entry of entries) {
        const entryDate = new Date(entry.createdAt);
        entryDate.setHours(0, 0, 0, 0);

        const diffDays = Math.floor(
          (checkDate.getTime() - entryDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 0) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else if (diffDays === 1) {
          currentStreak++;
          checkDate = entryDate;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Get existing streak or create new one
    const existingStreak = await prisma.streak.findUnique({
      where: { userId: session.user.id },
    });

    const longestStreak = existingStreak
      ? Math.max(existingStreak.longestStreak, currentStreak)
      : currentStreak;

    const streak = await prisma.streak.upsert({
      where: { userId: session.user.id },
      update: {
        currentStreak,
        longestStreak,
        lastEntry: entries.length > 0 ? entries[0].createdAt : null,
      },
      create: {
        userId: session.user.id,
        currentStreak,
        longestStreak,
        lastEntry: entries.length > 0 ? entries[0].createdAt : null,
      },
    });

    return NextResponse.json(streak);
  } catch (error) {
    console.error("Error updating streak:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
