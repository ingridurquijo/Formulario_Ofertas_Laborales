const mongoose = require("mongoose");

/* ==========================
   CONEXIÓN MONGODB ATLAS
========================== */
const MONGO_URI =
  "mongodb://admin:Soy_feliz.15@ac-lmxq8bf-shard-00-00.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-01.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-02.bdtmoix.mongodb.net:27017/?ssl=true&replicaSet=atlas-cvylz1-shard-0&authSource=admin&appName=Cluster0";

/* ==========================
   ESQUEMA HERRAMIENTAS
========================== */
const herramientaSchema = new mongoose.Schema({
  id_herramienta: {
    type: Number,
    unique: true,
    required: true,
  },

  nombre: {
    type: String,
    unique: true,
    required: true,
    trim: true,
  },
});

/* ==========================
   MODELO
========================== */
const Herramienta = mongoose.model(
  "herramientas",
  herramientaSchema
);

/* ==========================
   HERRAMIENTAS BASE
========================== */
const herramientas = [
  { id_herramienta: 1, nombre: "SQL" },
  { id_herramienta: 2, nombre: "MySQL" },
  { id_herramienta: 3, nombre: "PostgreSQL" },
  { id_herramienta: 4, nombre: "Oracle" },
  { id_herramienta: 5, nombre: "Snowflake" },
  { id_herramienta: 6, nombre: "BigQuery" },
  { id_herramienta: 7, nombre: "Python" },
  { id_herramienta: 8, nombre: "R" },
  { id_herramienta: 9, nombre: "Pandas" },
  { id_herramienta: 10, nombre: "NumPy" },
  { id_herramienta: 11, nombre: "PySpark" },
  { id_herramienta: 12, nombre: "ETL" },
  { id_herramienta: 13, nombre: "Data Warehouse" },
  { id_herramienta: 14, nombre: "Power BI" },
  { id_herramienta: 15, nombre: "Tableau" },
  { id_herramienta: 16, nombre: "Looker Studio" },
  { id_herramienta: 17, nombre: "Excel" },
  { id_herramienta: 18, nombre: "Power Query" },
  { id_herramienta: 19, nombre: "Power Pivot" },
  { id_herramienta: 20, nombre: "Matplotlib" },
  { id_herramienta: 21, nombre: "Seaborn" },
  { id_herramienta: 22, nombre: "AWS" },
  { id_herramienta: 23, nombre: "Azure Data Factory" },
  { id_herramienta: 24, nombre: "Azure Synapse" },
];

/* ==========================
   CARGAR HERRAMIENTAS
========================== */
async function cargarHerramientas() {
  try {
    for (const herramienta of herramientas) {
      const existe = await Herramienta.findOne({
        nombre: herramienta.nombre,
      });

      if (!existe) {
        await Herramienta.create({
          id_herramienta: herramienta.id_herramienta,
          nombre: herramienta.nombre,
        });

        console.log(
          `Herramienta creada: ${herramienta.nombre}`
        );
      } else {
        console.log(
          `Ya existe: ${herramienta.nombre}`
        );
      }
    }

    console.log(
      "\nColección herramientas cargada correctamente."
    );
  } catch (error) {
    console.error("Error:", error);
  }
}

/* ==========================
   INICIAR PROCESO
========================== */
async function iniciar() {
  try {
    await mongoose.connect(MONGO_URI, {
      dbName: "ofertas_laborales",
    });

    console.log("Conectado a Atlas");

    await cargarHerramientas();

    await mongoose.disconnect();

    console.log("Conexión cerrada");
  } catch (error) {
    console.error("Error de conexión:", error);
  }
}

iniciar();
