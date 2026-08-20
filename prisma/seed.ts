import "dotenv/config";
import { PrismaClient, Role } from "../src/generated/prisma/client.js";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Admin user
  const adminHash = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash: adminHash,
      name: "管理员",
      role: Role.ADMIN,
    },
  });
  console.log(`  Admin user: ${admin.email}`);

  // Test user
  const userHash = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      passwordHash: userHash,
      name: "测试用户",
      role: Role.USER,
    },
  });
  console.log(`  Test user: ${user.email}`);

  // Categories
  const categories = [
    { name: "手机数码", slug: "phones", description: "手机、平板、数码配件" },
    { name: "电脑办公", slug: "computers", description: "笔记本、台式机、办公设备" },
    { name: "家用电器", slug: "appliances", description: "电视、冰箱、洗衣机等" },
    { name: "服装鞋帽", slug: "clothing", description: "男装、女装、鞋靴、配饰" },
    { name: "食品生鲜", slug: "food", description: "零食、水果、生鲜食材" },
    { name: "图书文娱", slug: "books", description: "图书、文具、乐器" },
  ];

  const createdCategories: Record<string, string> = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { name: cat.name },
      update: { slug: cat.slug },
      create: cat,
    });
    createdCategories[cat.name] = created.id;
    console.log(`  Category: ${created.name}`);
  }

  // Products
  const products = [
    { name: "iPhone 16 Pro", price: 7999, stock: 100, category: "手机数码", images: ["https://picsum.photos/seed/iphone16/400/400", "https://picsum.photos/seed/iphone16b/400/400"], description: "全新A18 Pro芯片，钛金属设计" },
    { name: "华为 Mate 70 Pro", price: 6999, stock: 80, category: "手机数码", images: ["https://picsum.photos/seed/mate70/400/400"], description: "麒麟芯片，卫星通信" },
    { name: "AirPods Pro 3", price: 1899, stock: 200, category: "手机数码", images: ["https://picsum.photos/seed/airpods3/400/400"], description: "自适应降噪，空间音频" },
    { name: "MacBook Air M4", price: 8999, stock: 60, category: "电脑办公", images: ["https://picsum.photos/seed/macm4/400/400"], description: "M4芯片，15英寸Liquid Retina" },
    { name: "ThinkPad X1 Carbon", price: 9999, stock: 40, category: "电脑办公", images: ["https://picsum.photos/seed/thinkpad/400/400"], description: "商务轻薄本，14英寸2.8K" },
    { name: "戴尔 U2724D 显示器", price: 3299, stock: 50, category: "电脑办公", images: ["https://picsum.photos/seed/dell27/400/400"], description: "27英寸2K，IPS Black技术" },
    { name: "戴森 V16 吸尘器", price: 4999, stock: 30, category: "家用电器", images: ["https://picsum.photos/seed/dysonv16/400/400"], description: "激光探测，智能吸力调节" },
    { name: "米家空气净化器 5", price: 2499, stock: 45, category: "家用电器", images: ["https://picsum.photos/seed/xiaomiAir/400/400"], description: "CADR 800m³/h，OLED触控" },
    { name: "Nike Air Max 270", price: 1199, stock: 150, category: "服装鞋帽", images: ["https://picsum.photos/seed/nike270/400/400"], description: "经典气垫跑鞋" },
    { name: "优衣库轻薄羽绒服", price: 599, stock: 200, category: "服装鞋帽", images: ["https://picsum.photos/seed/uniqlo/400/400"], description: "轻暖便携，防水面料" },
    { name: "三只松鼠坚果礼盒", price: 168, stock: 500, category: "食品生鲜", images: ["https://picsum.photos/seed/nuts/400/400"], description: "每日坚果，30包独立装" },
    { name: "《深入理解计算机系统》", price: 139, stock: 80, category: "图书文娱", images: ["https://picsum.photos/seed/csbook/400/400"], description: "CS:APP 原书第4版" },
  ];

  for (const product of products) {
    const categoryId = createdCategories[product.category];
    const existing = await prisma.product.findFirst({
      where: { name: product.name },
    });
    if (!existing) {
      await prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          images: JSON.stringify(product.images),
          categoryId,
        },
      });
      console.log(`  Product: ${product.name} ¥${product.price}`);
    }
  }

  console.log("✅ Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
