import clientPromise from "../../lib/mongodb";
import { Collections } from "../../lib/models";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("store");
    let settings = await db
      .collection(Collections.SETTINGS)
      .findOne({ key: "timer" });
    if (!settings) {
      const defaultDate = new Date();
      defaultDate.setDate(defaultDate.getDate() + 3);
      settings = { key: "timer", targetDate: defaultDate.toISOString() };
      await db.collection(Collections.SETTINGS).insertOne(settings);
    }
    return NextResponse.json(
      { targetDate: settings.targetDate },
      { status: 200 },
    );
  } catch (error) {
    console.error("خطأ في جلب الإعدادات:", error);
    return NextResponse.json(
      { error: "خطأ في جلب الإعدادات" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.targetDate) {
      return NextResponse.json({ error: "التاريخ مطلوب" }, { status: 400 });
    }
    const client = await clientPromise;
    const db = client.db("store");
    await db
      .collection(Collections.SETTINGS)
      .updateOne(
        { key: "timer" },
        { $set: { key: "timer", targetDate: body.targetDate } },
        { upsert: true },
      );
    return NextResponse.json(
      { message: "تم تحديث التاريخ", targetDate: body.targetDate },
      { status: 200 },
    );
  } catch (error) {
    console.error("خطأ في تحديث الإعدادات:", error);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}
