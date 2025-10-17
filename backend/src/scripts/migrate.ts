import sequelize from '../config/database';
import { up as createUsersTable } from '../migrations/001-create-users-table';
import { up as createRefreshTokensTable } from '../migrations/002-create-refresh-tokens-table';

const runMigrations = async () => {
  try {
    console.log('Migration başlatılıyor...');

    await sequelize.authenticate();
    console.log('Veritabanına bağlandı');

    
    await createUsersTable(sequelize.getQueryInterface());
    console.log('Users tablosu oluşturuldu');

    await createRefreshTokensTable(sequelize.getQueryInterface());
    console.log('Refresh tokens tablosu oluşturuldu');

    console.log('Tüm migration işlemleri başarıyla tamamlandı');
    process.exit(0);
  } catch (error) {
    console.error('Migration başarısız:', error);
    process.exit(1);
  }
};

runMigrations();

