import clientPromise from "../../lib/mongodb";
import { Collections, createProduct } from "../../lib/models";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.name || !body.price) {
      return NextResponse.json(
        { error: "اسم المنتج والسعر مطلوبان" },
        { status: 400 },
      );
    }
    const client = await clientPromise;
    const db = client.db("store");
    const collection = db.collection(Collections.PRODUCTS);
    const newProduct = createProduct(body);
    const result = await collection.insertOne(newProduct);
    return NextResponse.json(
      {
        message: "تم إضافة المنتج",
        product: { ...newProduct, _id: result.insertedId },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("خطأ في إضافة المنتج:", error);
    return NextResponse.json({ error: "خطأ في الخادم" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db("store");
    const products = await db
      .collection(Collections.PRODUCTS)
      .find({})
      .toArray();
    return NextResponse.json(products, { status: 200 });
  } catch (error) {
    console.error("خطأ في جلب المنتجات:", error);
    return NextResponse.json({ error: "خطأ في جلب المنتجات" }, { status: 500 });
  }
}
