import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// 1. Ver estado del sistema y negocios
app.get('/', async (req, res) => {
  const proyectos = await prisma.project.findMany();
  res.json({ 
    mensaje: "✅ Backend de Marcelo MDQ",
    negocios_activos: proyectos.map(p => p.name),
    status: "Base de datos conectada"
  });
});

// 2. Cargar un nuevo gasto
app.post('/gastos', async (req, res) => {
  const { amount, category, description, projectName } = req.body;

  try {
    // Buscamos el proyecto por nombre (ej: "BARO Burritos")
    const project = await prisma.project.findFirst({
      where: { name: { contains: projectName, mode: 'insensitive' } }
    });

    if (!project) {
      return res.status(404).json({ error: "Proyecto no encontrado" });
    }

    const nuevaTransaccion = await prisma.transaction.create({
      data: {
        amount: parseFloat(amount),
        category,
        description,
        type: 'GASTO',
        projectId: project.id
      }
    });

    res.json({ mensaje: "Gasto registrado con éxito", transaccion: nuevaTransaccion });
  } catch (error) {
    res.status(500).json({ error: "Error al registrar el gasto" });
  }
});

// 3. Obtener reporte de gastos por proyecto 
app.get("/reporte/:proyecto", async (req, res) => { 
  const { proyecto } = req.params; 
  try { 
    const project = await prisma.project.findFirst({ 
      where: { name: { contains: proyecto, mode: "insensitive" } }, 
      include: { transactions: true } 
    }); 
    if (!project) return res.status(404).json({ error: "Proyecto no encontrado" }); 
    const totalGastado = project.transactions.reduce((acc, t) => acc + t.amount, 0); 
    res.json({ 
      negocio: project.name, 
      total_gastos: totalGastado, 
      cantidad_transacciones: project.transactions.length, 
      detalle: project.transactions 
    }); 
  } catch (error) { 
    res.status(500).json({ error: "Error al generar el reporte" }); 
  } 
}); 

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor operativo en puerto ${PORT}`);
});
