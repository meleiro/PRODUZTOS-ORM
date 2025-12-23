// repositorioProductos.js
const pool = require("../db/db");
const Producto = require("../clases/Producto");
const ProductoDigital = require("../clases/ProductoDigital");

// ---------- CREAR ----------
// --- LISTAR TODOS ---
async function obtenerTodos() {
  const result = await pool.query(`
    SELECT p.id, p.nombre, p.precio, p.stock, p.tipo,
           d.tamano_descarga_mb
    FROM productos p
    LEFT JOIN productos_digitales d ON d.producto_id = p.id
    ORDER BY p.id
  `);
  return result.rows;
}

// --- OBTENER UNO POR ID ---
async function obtenerPorId(id) {
  const result = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, p.tipo,
            d.tamano_descarga_mb
     FROM productos p
     LEFT JOIN productos_digitales d ON d.producto_id = p.id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

// --- ACTUALIZAR SOLO CAMPOS COMUNES (nombre, precio, stock) ---
async function actualizarProducto(id, datos) {
  const { nombre, precio, stock } = datos;

  const result = await pool.query(
    `UPDATE productos
     SET nombre = $1,
         precio = $2,
         stock  = $3
     WHERE id = $4
     RETURNING *`,
    [nombre, precio, stock, id]
  );

  return result.rows[0] || null;
}

// --- BORRAR (con ON DELETE CASCADE en productos_digitales) ---
async function borrarProducto(id) {
  await pool.query("DELETE FROM productos WHERE id = $1", [id]);
}


// Producto físico
async function insertarProducto(producto) {
  const { nombre, precio, stock } = producto;
  const result = await pool.query(
    `INSERT INTO productos (nombre, precio, stock, tipo)
     VALUES ($1, $2, $3, 'FISICO')
     RETURNING *`,
    [nombre, precio, stock]
  );
  return result.rows[0];
}

// Producto digital (inserta en las dos tablas)
async function insertarProductoDigital(productoDigital) {
  const { nombre, precio, stock, tamañoDescarga } = productoDigital;

  // 1) Insertamos en productos
  const resultProd = await pool.query(
    `INSERT INTO productos (nombre, precio, stock, tipo)
     VALUES ($1, $2, $3, 'DIGITAL')
     RETURNING *`,
    [nombre, precio, stock]
  );

  const productoId = resultProd.rows[0].id;

  // 2) Insertamos en productos_digitales
  const resultDig = await pool.query(
    `INSERT INTO productos_digitales (producto_id, tamano_descarga_mb)
     VALUES ($1, $2)
     RETURNING *`,
    [productoId, tamañoDescarga]
  );

  return {
    ...resultProd.rows[0],
    tamano_descarga_mb: resultDig.rows[0].tamano_descarga_mb
  };
}

// ---------- LEER ----------

// Todos los productos (físicos + digitales)
async function obtenerTodos() {
  const result = await pool.query(`
    SELECT p.id, p.nombre, p.precio, p.stock, p.tipo,
           d.tamano_descarga_mb
    FROM productos p
    LEFT JOIN productos_digitales d ON d.producto_id = p.id
    ORDER BY p.id
  `);
  return result.rows;
}

// Un producto por id
async function obtenerPorId(id) {
  const result = await pool.query(
    `SELECT p.id, p.nombre, p.precio, p.stock, p.tipo,
            d.tamano_descarga_mb
     FROM productos p
     LEFT JOIN productos_digitales d ON d.producto_id = p.id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

// ---------- ACTUALIZAR ----------

async function actualizarProducto(id, datos) {
  const { nombre, precio, stock } = datos;

  const result = await pool.query(
    `UPDATE productos
     SET nombre = $1,
         precio = $2,
         stock  = $3
     WHERE id = $4
     RETURNING *`,
    [nombre, precio, stock, id]
  );

  return result.rows[0] || null;
}

async function actualizarTamanoDigital(idProducto, tamanoDescargaMb) {
  const result = await pool.query(
    `UPDATE productos_digitales
     SET tamano_descarga_mb = $1
     WHERE producto_id = $2
     RETURNING *`,
    [tamanoDescargaMb, idProducto]
  );
  return result.rows[0] || null;
}

// ---------- BORRAR ----------

async function borrarProducto(id) {
  // ON DELETE CASCADE se encarga de borrar el digital, si existe
  await pool.query(`DELETE FROM productos WHERE id = $1`, [id]);
}

module.exports = {
  insertarProducto,
  insertarProductoDigital,
  obtenerTodos,
  obtenerPorId,
  actualizarProducto,
  borrarProducto,
  obtenerTodos,
  obtenerPorId,
  actualizarProducto,
  actualizarTamanoDigital,
  borrarProducto
};
