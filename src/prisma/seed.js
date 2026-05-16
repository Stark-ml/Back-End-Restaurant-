const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  datasourceUrl: 'postgresql://postgres:1234@localhost:5432/restaurant_qr',
});

async function main() {
  console.log('Seeding database...');

  const users = [
    { username: 'admin',   password: 'admin123',   role: 'ADMIN'   },
    { username: 'chef',    password: 'chef123',    role: 'CHEF'    },
    { username: 'waiter',  password: 'waiter123',  role: 'WAITER'  },
    { username: 'cashier', password: 'cashier123', role: 'CASHIER' },
  ];

  for (const u of users) {
    const hashed = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where:  { username: u.username },
      update: { password: hashed },
      create: { username: u.username, password: hashed, role: u.role },
    });
  }
  console.log('Users seeded');

  for (let i = 1; i <= 10; i++) {
    await prisma.restaurantTable.upsert({
      where:  { tableNumber: i },
      update: {},
      create: { tableNumber: i, qrCodeUrl: '/customer/table/' + i, status: 'AVAILABLE' },
    });
  }
  console.log('Tables seeded');

  const categoryNames = ['Appetizers', 'Main Dishes', 'Drinks', 'Desserts'];
  const categories = {};
  for (const name of categoryNames) {
    let cat = await prisma.category.findFirst({ where: { name } });
    if (!cat) cat = await prisma.category.create({ data: { name } });
    categories[name] = cat.id;
  }
  console.log('Categories seeded');

  const menuItems = [
    { name: 'Spring Rolls',        description: 'something', price: 5.99, imageUrl: 'https://images.unsplash.com/photo-1548869190-2e9e75aaab2f?w=400', categoryId: categories['Appetizers'] },
    { name: 'Garlic Bread',        description: 'ZZZZZZZZZZZZZZZZZZZZZZZZZZZZ',         price: 3.99, imageUrl: 'https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=400', categoryId: categories['Appetizers'] },
    { name: 'Caesar Salad',        description: 'RomaineEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE',  price: 7.99, imageUrl: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400', categoryId: categories['Appetizers'] },
    { name: 'Grilled Chicken',     description: 'Herb-marinated chicken with roasted vegetables',        price: 15.99, imageUrl: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c3?w=400', categoryId: categories['Main Dishes'] },
    { name: 'Beef Burger',         description: 'Angus beef patty with lettuce, tomato, and fries',      price: 13.99, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', categoryId: categories['Main Dishes'] },
    { name: 'Margherita Pizza',    description: 'Tomato sauce, fresh mozzarella, and basil',             price: 12.99, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', categoryId: categories['Main Dishes'] },
    { name: 'Grilled Salmon',      description: 'Atlantic salmon with lemon butter and greens',          price: 18.99, imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400', categoryId: categories['Main Dishes'] },
    { name: 'Pasta Carbonara',     description: 'Spaghetti with pancetta, egg, parmesan',                price: 11.99, imageUrl: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400', categoryId: categories['Main Dishes'] },
    { name: 'Orange Juice',        description: 'Freshly squeezed orange juice (300ml)',                 price: 3.99, imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400', categoryId: categories['Drinks'] },
    { name: 'Iced Lemonade',       description: 'House-made lemonade with fresh mint (400ml)',           price: 3.49, imageUrl: 'https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400', categoryId: categories['Drinks'] },
    { name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with vanilla ice cream',            price: 6.99, imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400', categoryId: categories['Desserts'] },
    { name: 'Tiramisu',            description: 'Classic Italian dessert with espresso',                 price: 6.49, imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', categoryId: categories['Desserts'] },
  ];

  for (const item of menuItems) {
    const exists = await prisma.menuItem.findFirst({ where: { name: item.name, categoryId: item.categoryId } });
    if (!exists) await prisma.menuItem.create({ data: { ...item, isAvailable: true } });
  }
  console.log('Menu items seeded');

  console.log('\nSeed complete! Login accounts:');
  console.log('  admin / admin123');
  console.log('  chef / chef123');
  console.log('  waiter / waiter123');
  console.log('  cashier / cashier123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
