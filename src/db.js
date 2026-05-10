const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'db_contagem'
});

db.connect(err => {
  if (err) console.log(err);
  else console.log("Banco conectado");
});

module.exports = db;
