const modo = (process.env.DATA_LAYER || "DAO").toUpperCase();

module.exports = modo === "ORM"
  ? require("./ProductosORM")
  : require("./ProductosDAO");