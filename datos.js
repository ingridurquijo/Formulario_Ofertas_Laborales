// =======================================================
// IMPORTAR OFERTAS DESDE CSV
// =======================================================

const mongoose = require("mongoose");
const fs = require("fs");

// =======================================================
// CONFIGURACIÓN
// =======================================================

const MONGO_URI =
  "mongodb://admin:Soy_feliz.15@ac-lmxq8bf-shard-00-00.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-01.bdtmoix.mongodb.net:27017,ac-lmxq8bf-shard-00-02.bdtmoix.mongodb.net:27017/?ssl=true&replicaSet=atlas-cvylz1-shard-0&authSource=admin&appName=Cluster0";

const CSV_PATH =
  String.raw`C:\Users\USUARIO\Downloads\Empresas grupo BD(Template).csv`;

// =======================================================
// FUNCIONES
// =======================================================

function normalizar(texto) {
  return texto ? texto.trim().replace(/\s+/g, " ") : "";
}

function convertirSalario(valor) {
  if (!valor) return null;

  return Number(
    valor
      .replace(/\$/g, "")
      .replace(/\./g, "")
      .replace(/,/g, "")
      .trim()
  );
}

// =======================================================
// ESQUEMAS
// =======================================================

const ofertaSchema = new mongoose.Schema(
  {
    id_oferta: Number,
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
    enlace: String,
  },
  {
    collection: "ofertas",
  }
);

const herramientaSchema = new mongoose.Schema(
  {
    id_herramienta: Number,
    nombre: String,
  },
  {
    collection: "herramientas",
  }
);

const ofertaHerramientaSchema = new mongoose.Schema(
  {
    id_oferta: Number,
    id_herramienta: Number,
  },
  {
    collection: "ofertas_herramientas",
  }
);

// =======================================================
// MODELOS
// =======================================================

const Oferta =
  mongoose.models.ofertas ||
  mongoose.model("ofertas", ofertaSchema);

const Herramienta =
  mongoose.models.herramientas ||
  mongoose.model("herramientas", herramientaSchema);

const OfertaHerramienta =
  mongoose.models.ofertas_herramientas ||
  mongoose.model(
    "ofertas_herramientas",
    ofertaHerramientaSchema
  );

// =======================================================
// IMPORTACIÓN
// =======================================================

async function importarCSV() {
  try {
    console.log("Conectando a MongoDB...");

    await mongoose.connect(MONGO_URI, {
      dbName: "ofertas_laborales",
    });

    console.log("Conectado correctamente");

    // ============================================
    // CARGAR HERRAMIENTAS EXISTENTES
    // ============================================

    const herramientasDB = await Herramienta.find();

    const herramientaMap = {};

    herramientasDB.forEach((herramienta) => {
      herramientaMap[
        normalizar(herramienta.nombre).toLowerCase()
      ] = herramienta.id_herramienta;
    });

    // ============================================
    // LEER CSV
    // ============================================

    const contenido = fs.readFileSync(
      CSV_PATH,
      "latin1"
    );

    const lineas = contenido.split(/\r?\n/);

    console.log("CABECERA:");
    console.log(lineas[0]);

    console.log("\nPRIMER REGISTRO:");
    console.log(lineas[1]);

    const prueba = lineas[1].split(";");

    console.log("\nCOLUMNAS DETECTADAS:");
    console.log(prueba.length);

    console.log(prueba);

    console.log(
      `\nProcesando ${lineas.length - 1} registros...\n`
    );

    let creados = 0;
    let duplicados = 0;
    let errores = 0;

    // ============================================
    // RECORRER REGISTROS
    // ============================================

    for (let i = 1; i < lineas.length; i++) {
      const fila = lineas[i].trim();

      if (!fila) continue;

      const c = fila.split(";");

      if (c.length < 14) {
        errores++;

        console.log(
          `ERROR FILA ${i}: tiene ${c.length} columnas`
        );

        continue;
      }

      const enlace = c[13]?.trim();

      if (!enlace) {
        errores++;

        console.log(
          `ERROR FILA ${i}: enlace vacío`
        );

        continue;
      }

      // ============================================
      // VALIDAR DUPLICADOS
      // ============================================

      const existeOferta =
        await Oferta.findOne({
          enlace,
        });

      if (existeOferta) {
        duplicados++;
        continue;
      }

      // ============================================
      // GENERAR ID OFERTA
      // ============================================

      const ultimaOferta =
        await Oferta.findOne().sort({
          id_oferta: -1,
        });

      const nuevoIdOferta =
        ultimaOferta
          ? ultimaOferta.id_oferta + 1
          : 1;

      // ============================================
      // CREAR OFERTA
      // ============================================

      const nuevaOferta =
        await Oferta.create({
          id_oferta: nuevoIdOferta,
          analista: c[0]?.trim(),
          empresa: c[1]?.trim(),
          salario: convertirSalario(c[2]),
          cargo: c[3]?.trim(),
          modalidad: c[4]?.trim(),
          experiencia: Number(c[5]) || 0,
          idioma: c[6]?.trim(),
          ciudad: c[7]?.trim(),
          nivel: c[8]?.trim(),
          detalles: c[12]?.trim(),
          enlace: c[13]?.trim(),
        });

      // ============================================
      // TECNOLOGÍAS
      // ============================================

      const tecnologias = [
        c[9],
        c[10],
        c[11],
      ]
        .map((t) => normalizar(t))
        .filter(Boolean);

      const tecnologiasUnicas = [
        ...new Set(tecnologias),
      ];

      // ============================================
      // CREAR RELACIONES
      // ============================================

      for (const tecnologia of tecnologiasUnicas) {
        let idHerramienta =
          herramientaMap[
            tecnologia.toLowerCase()
          ];

        if (!idHerramienta) {
          const ultimaHerramienta =
            await Herramienta.findOne().sort({
              id_herramienta: -1,
            });

          const nuevoIdHerramienta =
            ultimaHerramienta
              ? ultimaHerramienta.id_herramienta + 1
              : 1;

          const nuevaHerramienta =
            await Herramienta.create({
              id_herramienta:
                nuevoIdHerramienta,
              nombre: tecnologia,
            });

          idHerramienta =
            nuevaHerramienta.id_herramienta;

          herramientaMap[
            tecnologia.toLowerCase()
          ] = idHerramienta;

          console.log(
            `Nueva herramienta creada: ${tecnologia}`
          );
        }

        await OfertaHerramienta.create({
          id_oferta:
            nuevaOferta.id_oferta,
          id_herramienta:
            idHerramienta,
        });
      }

      creados++;

      console.log(
        `[${creados}] Oferta creada: ${nuevaOferta.empresa}`
      );
    }

    // ============================================
    // RESUMEN
    // ============================================

    console.log("\n================================");
    console.log("IMPORTACIÓN FINALIZADA");
    console.log("================================");
    console.log("Ofertas creadas:", creados);
    console.log("Duplicadas:", duplicados);
    console.log("Errores:", errores);
    console.log("================================\n");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
    console.log("Conexión cerrada");
  }
}

// =======================================================
// EJECUTAR
// =======================================================

importarCSV();