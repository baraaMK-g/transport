import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { userId, content } = await req.json();

    if (!content || content.trim() === "") {
      return NextResponse.json({ success: false, error: "يرجى كتابة الشكوى أولاً" }, { status: 400 });
    }

    const targetUserId = userId ? Number(userId) : 1;

    const newMessage = await prisma.message.create({
      data: {
        userId: targetUserId,
        content: content.trim()
      }
    });

    return NextResponse.json({ success: true, message: "تم إرسال الرسالة بنجاح" });
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json({ success: false, error: "حدث خطأ أثناء إرسال الرسالة" }, { status: 500 });
  }
}