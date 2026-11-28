import { ORDER_PROGRESS, type OrderStatus } from "@abnv/shared";
import { db } from "../src/db.ts";

const CUSTOMERS = [
  {
    name: "Riya Sharma",
    email: "riya@example.com",
    phone: "9876543210",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400050",
  },
  {
    name: "Kabir Mehta",
    email: "kabir@example.com",
    phone: "9811122233",
    city: "Delhi",
    state: "Delhi",
    pincode: "110017",
  },
  {
    name: "Ananya Iyer",
    email: "ananya@example.com",
    phone: "9900011122",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560034",
  },
  {
    name: "Arjun Das",
    email: "arjun@example.com",
    phone: "9830098300",
    city: "Kolkata",
    state: "West Bengal",
    pincode: "700019",
  },
  {
    name: "Sneha Patil",
    email: "sneha@example.com",
    phone: "9765432109",
    city: "Pune",
    state: "Maharashtra",
    pincode: "411001",
  },
];

const STATUSES: OrderStatus[] = [
  "DELIVERED",
  "DELIVERED",
  "SHIPPED",
  "PACKED",
  "CONFIRMED",
  "PENDING",
  "PENDING",
  "CANCELLED",
];
const SOURCES = ["WEBSITE", "WEBSITE", "WEBSITE", "INSTAGRAM", "WHATSAPP"] as const;

/** A few weeks of believable orders so the admin dashboard isn't empty on day one. */
export async function seedDemoOrders(companyId: string): Promise<void> {
  const prisma = db();
  if ((await prisma.order.count({ where: { companyId } })) > 0) return;
  const variants = await prisma.variant.findMany({
    where: { product: { companyId } },
    include: { product: true },
    take: 40,
  });
  if (variants.length === 0) return;

  for (let index = 0; index < 24; index++) {
    const customer = CUSTOMERS[index % CUSTOMERS.length];
    const status = STATUSES[index % STATUSES.length];
    const createdAt = new Date(Date.now() - (index * 1.2 + 0.1) * 864e5);
    const picks = [
      variants[(index * 7) % variants.length],
      variants[(index * 11 + 3) % variants.length],
    ];
    const items = picks.map((variant, position) => ({
      productId: variant.productId,
      variantId: variant.id,
      productName: variant.product.name,
      variantTitle: variant.title,
      unitPrice: variant.price,
      quantity: position === 0 ? 1 + (index % 2) : 1,
    }));
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = subtotal >= 799 ? 0 : 79;
    const reached =
      status === "CANCELLED"
        ? ["PENDING", "CANCELLED"]
        : ORDER_PROGRESS.slice(0, ORDER_PROGRESS.indexOf(status) + 1);
    const { orderSeq } = await prisma.company.update({
      where: { id: companyId },
      data: { orderSeq: { increment: 1 } },
      select: { orderSeq: true },
    });

    await prisma.order.create({
      data: {
        companyId,
        number: `ABNV-${orderSeq}`,
        status,
        paymentStatus: status === "DELIVERED" ? "PAID" : "UNPAID",
        source: SOURCES[index % SOURCES.length],
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        address: {
          line1: `${12 + index}, Sunrise Apartments`,
          line2: "MG Road",
          landmark: "",
          city: customer.city,
          state: customer.state,
          pincode: customer.pincode,
        },
        subtotal,
        discount: 0,
        shipping,
        total: subtotal + shipping,
        appliedOffers: [],
        courier: ["SHIPPED", "DELIVERED"].includes(status) ? "Delhivery" : "",
        trackingNumber: ["SHIPPED", "DELIVERED"].includes(status) ? `DLV${100000 + index}` : "",
        createdAt,
        items: { create: items },
        events: {
          create: reached.map((step, offset) => ({
            status: step as OrderStatus,
            note: step === "PENDING" ? "Order placed" : "",
            createdAt: new Date(createdAt.getTime() + offset * 6 * 36e5),
          })),
        },
      },
    });
  }
}
