const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* ==========================
   NORMALIZAR TEXTO
========================== */
function normalizar(texto) {
  return texto.trim().replace(/\s+/g, " ");
}
/* ==========================
   CONEXIÓN MONGODB ATLAS
========================== */
mongoose
  .connect(
    "mongodb://admin:Soy_feliz.15@ac-lmxq8bf-shard-00-00.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-01.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-02.bdtmoix.mongodb.net:27017/?ssl=true&replicaSet=atlas-cvylz1-shard-0&authSource=admin&appName=Cluster0",
    {
      dbName: "ofertas_laborales",
    },
  )
  .then(() => console.log("Conectado a Atlas"))
  .catch((err) => console.log("Error conexión:", err));

/* ==========================
   ESQUEMAS
========================== */
const ofertaSchema = new mongoose.Schema({
  id_oferta: {
    type: Number,
    unique: true,
  },
  analista: String,
  empresa: String,
  salario: Number,
  cargo: String,
  modalidad: String,
  experiencia: Number,
  idioma: String,
  ciudad: String,
  nivel: String,
  detalles: String,
  enlace: {
    type: String,
    unique: true,
    required: true,
  },
});

const herramientaSchema = new mongoose.Schema({
  id_herramienta: {
    type: Number,
    unique: true,
  },
  nombre: {
    type: String,
    unique: true,
    required: true,
  },
});

const ofertaHerramientaSchema = new mongoose.Schema({
  id_oferta: Number,
  id_herramienta: Number,
});
/* Evitar relaciones duplicadas */
ofertaHerramientaSchema.index(
  {
    id_oferta: 1,
    id_herramienta: 1,
  },
  {
    unique: true,
  },
);
/* ==========================
   MODELOS
========================== */
const Oferta = mongoose.model("ofertas", ofertaSchema);
const Herramienta = mongoose.model("herramientas", herramientaSchema);
const OfertaHerramienta = mongoose.model(
  "ofertas_herramientas",
  ofertaHerramientaSchema,
);

/* ==========================
   GUARDAR OFERTA
========================== */
app.post("/guardar/ofertas", async (req, res) => {
  try {
    const datos = req.body;

    /* ==========================
       VALIDAR ENLACE ÚNICO
    ========================== */
    const ofertaExistente = await Oferta.findOne({
      enlace: datos.enlace,
    });

    if (ofertaExistente) {
      return res.status(400).json({
        exito: false,
        mensaje: "La oferta laboral ya fue registrada. Registre otra oferta.",
      });
    }

    /* ==========================
       GENERAR ID OFERTA
    ========================== */
    const ultimaOferta = await Oferta.findOne().sort({
      id_oferta: -1,
    });

    const nuevoIdOferta = ultimaOferta ? ultimaOferta.id_oferta + 1 : 1;

    /* ==========================
       CREAR OFERTA
    ========================== */
    const nuevaOferta = await Oferta.create({
      id_oferta: nuevoIdOferta,
      analista: datos.analista,
      empresa: datos.empresa,
      salario: datos.salario,
      cargo: datos.cargo,
      modalidad: datos.modalidad,
      experiencia: datos.experiencia,
      idioma: datos.idioma,
      ciudad: datos.ciudad,
      nivel: datos.nivel,
      detalles: datos.detalles,
      enlace: datos.enlace,
    });

    /* ==========================
   TECNOLOGÍAS
========================== */

    const tecnologiasUnicas = [...new Set(datos.tecnologias || [])];

    for (const tecnologia of tecnologiasUnicas) {
      const nombreNormalizado = normalizar(tecnologia);

      let herramienta = await Herramienta.findOne({
        nombre: {
          $regex: `^${nombreNormalizado.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&",
          )}$`,
          $options: "i",
        },
      });

      if (!herramienta) {
        const ultimaHerramienta = await Herramienta.findOne().sort({
          id_herramienta: -1,
        });

        const nuevoIdHerramienta = ultimaHerramienta
          ? ultimaHerramienta.id_herramienta + 1
          : 1;

        herramienta = await Herramienta.create({
          id_herramienta: nuevoIdHerramienta,
          nombre: tecnologia.trim(),
        });
      }

      await OfertaHerramienta.create({
        id_oferta: nuevaOferta.id_oferta,
        id_herramienta: herramienta.id_herramienta,
      });
    }

    /* ==========================
       RESPUESTA
    ========================== */
    res.json({
      exito: true,
      mensaje: "Oferta laboral registrada con éxito.",
      id_oferta: nuevaOferta.id_oferta,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      exito: false,
      mensaje: "Error interno del servidor",
    });
  }
});

/* ==========================
   CONSULTAR OFERTAS
========================== */
app.get("/guardar/ofertas", async (req, res) => {
  try {
    const ofertas = await Oferta.find().sort({
      id_oferta: 1,
    });

    res.json(ofertas);
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ==========================
   INICIAR SERVIDOR
========================== */
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});