const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const clientDir = path.join(__dirname, '..', 'node_modules', '.prisma', 'client');
const engineFile = path.join(clientDir, 'query_engine-windows.dll.node');

const mirrors = [
  process.env.PRISMA_ENGINES_MIRROR,
  'https://cdn.npmmirror.com/binaries/prisma',
  'https://registry.npmmirror.com/-/binary/prisma',
].filter(Boolean);

function run(command, env = {}) {
  execSync(command, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
  });
}

function hasGeneratedClient() {
  return fs.existsSync(engineFile) && fs.existsSync(path.join(clientDir, 'index.js'));
}

function generateWithMirror(mirror) {
  console.log(`\nPrisma generate (mirror: ${mirror || 'default'})...\n`);
  run('npx prisma generate', mirror ? { PRISMA_ENGINES_MIRROR: mirror } : {});
}

console.log('Настройка Prisma...');

if (hasGeneratedClient()) {
  console.log('Prisma Client уже сгенерирован, пропускаем generate.');
} else {
  let generated = false;

  for (const mirror of mirrors) {
    try {
      generateWithMirror(mirror);
      generated = true;
      break;
    } catch (error) {
      if (hasGeneratedClient()) {
        console.warn('generate завершился с предупреждением, но клиент найден — продолжаем.');
        generated = true;
        break;
      }
      console.warn(`Не удалось с зеркалом: ${mirror || 'default'}`);
    }
  }

  if (!generated && !hasGeneratedClient()) {
    console.error(
      '\nНе удалось выполнить prisma generate.\n' +
        'Попробуйте в PowerShell:\n' +
        '  $env:PRISMA_ENGINES_MIRROR="https://cdn.npmmirror.com/binaries/prisma"\n' +
        '  npm install\n' +
        '  npm run db:generate\n' +
        '\nЕсли ошибка EPERM — закройте антивирус/IDE и удалите папку node_modules\\.prisma\\client, затем повторите.\n'
    );
    process.exit(1);
  }
}

try {
  console.log('\nПрименение схемы БД...\n');
  run('npx prisma db push --skip-generate');
  console.log('\nЗаполнение тестовыми данными...\n');
  run('node prisma/seed.js');
  console.log('\nГотово: база данных и Prisma Client настроены.\n');
} catch (error) {
  console.error('\nОшибка инициализации БД. Проверьте файл .env и повторите npm run setup.\n');
  process.exit(1);
}
