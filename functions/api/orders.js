export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();

    const name = String(data.name || "").trim();
    const phone = String(data.phone || "").trim();
    const quantity = Number(data.quantity);
    const dimensions = String(data.dimensions || "").trim();
    const description = String(data.description || "").trim();

    if (!name || !phone || !/^[0-9۰-۹٠-٩+\-\s]{8,20}$/.test(phone)) {
      return Response.json(
        { success: false, message: "نام و شماره تماس معتبر وارد کنید." },
        { status: 400 }
      );
    }

    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10000000) {
      return Response.json(
        { success: false, message: "تعداد سفارش معتبر نیست." },
        { status: 400 }
      );
    }

    const basePrice = quantity * 4500;
    const discount = quantity > 5000 ? 1000000 : 0;
    const finalPrice = basePrice - discount;

    const id = crypto.randomUUID();
    const trackingCode = "CHP-" + crypto.randomUUID()
      .replace(/-/g, "")
      .slice(0, 10)
      .toUpperCase();

    await env.DB.prepare(`
      INSERT INTO orders (
        id, tracking_code, customer_name, customer_phone,
        service, quantity, dimensions, description,
        base_price, discount, final_price
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      id,
      trackingCode,
      name,
      phone,
      "چاپ سیلک",
      quantity,
      dimensions,
      description,
      basePrice,
      discount,
      finalPrice
    ).run();

    return Response.json({
      success: true,
      message: "سفارش با موفقیت ثبت شد.",
      trackingCode,
      basePrice,
      discount,
      finalPrice
    });

  } catch (error) {
    return Response.json(
      { success: false, message: "ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
