import clientPromise from "../../lib/mongodb";
import { Collections, createOrder } from "../../lib/models";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.customerName || !body.phone || !body.address || !body.productId) {
      return NextResponse.json(
        { error: "جميع الحقول مطلوبة" },
        { status: 400 },
      );
    }
    const client = await clientPromise;
    const db = client.db("store");
    const newOrder = createOrder(body);
    const result = await db.collection(Collections.ORDERS).insertOne(newOrder);
    return NextResponse.json(
      {
        message: "تم إنشاء الطلب بنجاح!",
        order: { ...newOrder, _id: result.insertedId },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("خطأ في إنشاء الطلب:", error);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("store");
    const orders = await db
      .collection(Collections.ORDERS)
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return NextResponse.json(orders, { status: 200 });
  } catch (error) {
    console.error("خطأ في جلب الطلبات:", error);
    return NextResponse.json({ error: "خطأ في جلب الطلبات" }, { status: 500 });
  }
}
