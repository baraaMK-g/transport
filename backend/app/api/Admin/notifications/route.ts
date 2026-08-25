import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const messages = await prisma.message.findMany({
      where: {
        user: { 
          role: { not: "PASSENGER" } 
        },
        userId: { not: 1 }
      },
      include: {
        user: { 
          select: { 
            fullName: true, 
            email: true, 
            role: true 
          } 
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    const notifications = messages.map(m => ({
      id: m.id,
      message: m.content,
      from: m.user?.fullName || 'النظام',
      email: m.user?.email || '---',
      createdAt: m.createdAt.toISOString()
    }));

    return NextResponse.json({ success: true, results: notifications });
  } catch (error) {
    console.error("Admin Notifications Error:", error);
    return NextResponse.json({ success: false, error: "فشل جلب الإشعارات" }, { status: 500 });
  }
}