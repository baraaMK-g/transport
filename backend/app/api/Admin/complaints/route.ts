import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const complaints = await prisma.message.findMany({
      where: {
        OR: [
          { userId: 1 },
          { user: { role: "PASSENGER" } }
        ],
        AND: [
          { content: { not: { contains: "تم إلغاء رحلتك" } } },
          { content: { not: { contains: "يرجى التوجّه" } } },
          { content: { not: { contains: "تأكيد الحجز" } } },
          { content: { not: { contains: "تم حجز" } } },
          { content: { not: { contains: "تمت إضافة الرحلة" } } }
        ]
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
      orderBy: { createdAt: 'desc' }
    });

    const formattedComplaints = complaints.map(c => {
      const isVisitor = c.userId === 1;

      return {
        id: c.id,
        passengerName: isVisitor ? "زائر" : (c.user?.fullName || "زائر"),
        email: isVisitor ? "---" : (c.user?.email || "---"),
        message: c.content,
        createdAt: c.createdAt
      };
    });

    return NextResponse.json({ success: true, data: formattedComplaints });
  } catch (error) {
    console.error("Complaints GET Error:", error);
    return NextResponse.json({ success: false, error: "فشل جلب رسائل صندوق الشكاوى" }, { status: 500 });
  }
}