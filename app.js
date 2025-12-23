const express = require("express");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");

// ✅ Repo dinámico (DAO u ORM)
const repo = require("./model/ProductosRepo");

const app = express();
const PORT = 3000;

// Motor de vistas EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Para leer datos de formularios (POST)
app.use(express.urlencoded({ extended: true }));

// ✅ Layouts
app.use(expressLayouts);
app.set("layout", "layout");

// Estáticos
app.use(express.static(path.join(__dirname, "public")));

// ---------------------------
// LISTAR PRODUCTOS
// ---------------------------
app.get("/productos", async (req, res) => {
  try {
    const productos = await repo.obtenerTodos();
    res.render("productos/lista", { title: "Listado", productos });
  } catch (err) {
    console.error("Error al obtener productos:", err);
    res.status(500).send("Error al obtener productos");
  }
});

// ---------------------------
// FORMULARIO NUEVO
// ---------------------------
app.get("/productos/nuevo", (req, res) => {
  res.render("productos/nuevo", { title: "Nuevo producto" });
});

// ---------------------------
// CREAR PRODUCTO (POST)
// Soporta FISICO o DIGITAL si el formulario envía tipo + tamanoDescarga
// ---------------------------
app.post("/productos", async (req, res) => {
  try {
    const { nombre, precio, stock, tipo, tamanoDescarga, tamañoDescarga } = req.body;

    const base = {
      nombre,
      precio: Number(precio),
      stock: Number(stock)
    };

    // Si el form no tiene tipo, esto crea físico (como antes)
    if ((tipo || "").toUpperCase() === "DIGITAL") {
      await repo.insertarProductoDigital({
        ...base,
        // aceptamos ambos por si el input se llama tamanoDescarga o tamañoDescarga
        tamañoDescarga: Number(tamañoDescarga ?? tamanoDescarga)
      });
    } else {
      await repo.insertarProducto(base);
    }

    res.redirect("/productos");
  } catch (err) {
    console.error("Error al crear producto:", err);
    res.status(500).send("Error al crear producto");
  }
});

// ---------------------------
// FORMULARIO EDITAR
// ---------------------------
app.get("/productos/:id/editar", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const producto = await repo.obtenerPorId(id);

    if (!producto) return res.status(404).send("Producto no encontrado");

    res.render("productos/editar", { title: "Editar producto", producto });
  } catch (err) {
    console.error("Error al cargar producto:", err);
    res.status(500).send("Error al cargar producto");
  }
});

// ---------------------------
// ACTUALIZAR PRODUCTO
// ---------------------------
app.post("/productos/:id/editar", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nombre, precio, stock } = req.body;

    await repo.actualizarProducto(id, {
      nombre,
      precio: Number(precio),
      stock: Number(stock)
    });

    res.redirect("/productos");
  } catch (err) {
    console.error("Error al actualizar producto:", err);
    res.status(500).send("Error al actualizar producto");
  }
});

// ---------------------------
// BORRAR PRODUCTO
// ---------------------------
app.post("/productos/:id/borrar", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await repo.borrarProducto(id);
    res.redirect("/productos");
  } catch (err) {
    console.error("Error al borrar producto:", err);
    res.status(500).send("Error al borrar producto");
  }
});

// INICIO
app.get("/", (req, res) => res.redirect("/productos"));

// ---------------------------
// LANZAR SERVIDOR
// ---------------------------
app.listen(PORT, () => {
  console.log(`🌐 Servidor web escuchando en http://localhost:${PORT}`);
  console.log(`🧩 DATA_LAYER = ${(process.env.DATA_LAYER || "DAO").toUpperCase()}`);
});

// ✅ Cierre elegante para Prisma (solo si repo.cerrar existe)
process.on("SIGINT", async () => {
  try {
    if (repo.cerrar) await repo.cerrar();
  } finally {
    process.exit(0);
  }
});
