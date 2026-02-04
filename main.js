const { Client } = require('pg');
const express = require('express');

const app = express();
app.use(express.json());

const con = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
});

con.connect()
  .then(() => console.log("connected"))
  .catch(err => console.error("db connect error:", err));

app.post('/postData', (req, res) => {
  const { name, id } = req.body;

  const insert_query = 'INSERT INTO demotable (name, id) VALUES ($1, $2)';

  con.query(insert_query, [name, id], (err, result) => {
    if (err) {
      res.send(err)
    } else {
      console.log(result)
      res.send("POSTED DATA")
    }
  });
});

app.get('/fetchData', (req, res) => {
  const fetch_query = 'Select  * from demotable';

  con.query(fetch_query, (err, result) => {
    if (err) {
      res.send(err)
    } else {
      res.send(result.rows)
    }
  });
});

app.get('/fetchbyId/:id', (req, res) => {
  const id = req.params.id;
  const query = 'SELECT * FROM demotable WHERE id = $1';

  con.query(query, [id], (err, result) => {
    if (err) {
      console.error('Error fetching by id:', err);
      return res.status(500).send('Error fetching by id');
    }
    res.status(200).json(result.rows); // id yoksa [] döner
  });
});

app.put('/update/:id', (req, res) => {
  const id = req.params.id;
  const { name } = req.body;
  const update_query = 'UPDATE demotable SET name = $1 WHERE id = $2';
  con.query(update_query, [name, id], (err, result) => {
    if (err) {
      res.send(err)
    } else {
      res.send("UPDATED");
    };
  });

});

app.delete('/delete/:id', (req, res) => {
  const id = req.params.id;

  const delete_query = 'DELETE FROM demotable WHERE id = $1';
  con.query(delete_query, [id], (err, result) => {
    if (err) {
      res.send(err)
    } else {
      res.send(result)
    }
  })
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("server running on port", PORT);
});
