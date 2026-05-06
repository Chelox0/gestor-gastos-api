import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Limpiar datos viejos (para evitar duplicados al re-ejecutar)
  await prisma.transaction.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // 2. Crearte a vos como usuario principal
  const user = await prisma.user.create({
    data: {
      email: 'marcelo@raiz.com.ar',
      name: 'Marcelo',
    },
  });

  console.log('✅ Usuario Marcelo creado');

  // 3. Crear tus 3 unidades de negocio
  const baro = await prisma.project.create({
    data: {
      name: 'BARO Burritos',
      description: 'Producción y delivery de burritos premium',
      userId: user.id,
    },
  });

  const raiz = await prisma.project.create({
    data: {
      name: 'RAÍZ Café',
      description: 'Café de especialidad móvil - Zanella Tricargo',
      userId: user.id,
    },
  });

  const girgolas = await prisma.project.create({
    data: {
      name: 'Gírgolas MDQ',
      description: 'Cultivo y venta de hongos gírgolas',
      userId: user.id,
    },
  });

  console.log('✅ Proyectos (BARO, RAÍZ, Gírgolas) vinculados');

  // 4. Cargar unos gastos iniciales de prueba
  await prisma.transaction.createMany({
    data: [
      {
        amount: 15000,
        type: 'GASTO',
        category: 'Materia Prima',
        description: 'Compra 25kg Harina 000',
        projectId: baro.id,
      },
      {
        amount: 45000,
        type: 'GASTO',
        category: 'Materia Prima',
        description: 'Bolsa Café Verde Timbuyacu (Puerto Blest)',
        projectId: raiz.id,
      },
      {
        amount: 8000,
        type: 'GASTO',
        category: 'Insumos',
        description: 'Sustrato para bloques de gírgolas',
        projectId: girgolas.id,
      },
    ],
  });

  console.log('✅ Transacciones iniciales cargadas con éxito');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
