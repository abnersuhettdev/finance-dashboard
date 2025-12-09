import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // const now = new Date();
  // const month = now.getMonth() + 1;
  // const year = now.getFullYear();

  // await prisma.overview.create({
  //   data: {
  //     totalCash: 0,
  //     expenses: 0,
  //     retainedBalance: 0,
  //     availableBalance: 0,
  //     month,
  //     year,
  //   },
  // });

  // console.log(`✅ Overview criado`);

  // await prisma.platform.create({
  //   data: {
  //     key: 'disrupty',
  //     label: 'Disrupty',
  //   },
  // });

  // await prisma.platform.create({
  //   data: {
  //     key: 'cartpandaProducer',
  //     label: 'Cartpanda Produtor',
  //   },
  // });

  // await prisma.platform.create({
  //   data: {
  //     key: 'cartpandaAffiliate',
  //     label: 'Cartpanda Afiliado',
  //   },
  // });

  // await prisma.platform.create({
  //   data: {
  //     key: 'perfectpay',
  //     label: 'Perfect Pay',
  //   },
  // });

  console.log(`✅ Plataformas atualizadas`);

  console.log('🌱 Seed finalizado!');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
