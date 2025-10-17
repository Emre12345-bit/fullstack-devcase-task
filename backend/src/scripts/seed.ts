import bcrypt from 'bcrypt';
import sequelize from '../config/database';
import { User } from '../models';

const seedData = async () => {
  try {
    console.log('Seed başlatılıyor...');

    await sequelize.authenticate();
    console.log('Veritabanına bağlandı');

    
    await User.destroy({ where: {}, force: true });
    console.log('Mevcut veriler temizlendi');

    
    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    
    const admin = await User.create({
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      status: 'active',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    });
    console.log('Admin kullanıcı oluşturuldu');

    
    const user1 = await User.create({
      email: 'john@example.com',
      password: hashedPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'user',
      status: 'active',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      parentId: admin.id,
    });

    const user2 = await User.create({
      email: 'jane@example.com',
      password: hashedPassword,
      firstName: 'Jane',
      lastName: 'Smith',
      role: 'user',
      status: 'active',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
      parentId: admin.id,
    });
    console.log('Parent kullanıcılar oluşturuldu');

    
    await User.bulkCreate([
      {
        email: 'alice@example.com',
        password: hashedPassword,
        firstName: 'Alice',
        lastName: 'Smith',
        role: 'user',
        status: 'active',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice',
        parentId: user1.id,
      },
      {
        email: 'bob@example.com',
        password: hashedPassword,
        firstName: 'Bob',
        lastName: 'Johnson',
        role: 'user',
        status: 'active',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob',
        parentId: user1.id,
      },
      {
        email: 'charlie@example.com',
        password: hashedPassword,
        firstName: 'Charlie',
        lastName: 'Brown',
        role: 'user',
        status: 'inactive',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie',
        parentId: user2.id,
      },
      {
        email: 'diana@example.com',
        password: hashedPassword,
        firstName: 'Diana',
        lastName: 'Prince',
        role: 'user',
        status: 'active',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana',
        parentId: user2.id,
      },
    ]);
    console.log('Child kullanıcılar oluşturuldu');

    console.log('\nSeed işlemi başarıyla tamamlandı');
    console.log('\nTest kullanıcı bilgileri:');
    console.log('Email: admin@example.com');
    console.log('Şifre: Admin123!');

    process.exit(0);
  } catch (error) {
    console.error('Seed başarısız:', error);
    process.exit(1);
  }
};

seedData();

