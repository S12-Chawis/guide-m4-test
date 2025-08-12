const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const app = express();
const multer = require('multer');
const path = require('path');
const csv = require('fast-csv');
const fs = require('fs');

app.use(bodyParser.urlencoded({extended:false}));

app.use(bodyParser.json());

//SET UP MULTER FOR FILE UPLOADS

let storage = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, './uploads/');
    },
    filename: (req, file, callback) => {
        callback(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
})

let upload = multer({
    storage: storage
})

//CREATE CONNECTION TO DB

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '#contrasenaNum1013',
    database: 'module4test'
})

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
})

app.post('/import-users', upload.single('users'), (req, res) => {
    console.log(req.file.path);
    let query = 'INSERT INTO users (name,age,country) VALUES ?';
    uploadCsv(__dirname + '/uploads/' + req.file.filename, query);
    res.send('File uploaded and data imported successfully!');
})

app.post('/import-pets', upload.single('pets'), (req, res) => {
    console.log(req.file.path);
    let query = 'INSERT INTO pets (name,raza,vacunado,age) VALUES ?';
    uploadCsv(__dirname + '/uploads/' + req.file.filename, query);
    res.send('File uploaded and data imported successfully!');
})

function uploadCsv(path, query) {
    let stream = fs.createReadStream(path);
    let csvDataColl = [];
    let fileStream = csv
    .parse()
    .on('data', (data) => {
        csvDataColl.push(data);
    })
    .on('end', () => {
        csvDataColl.shift(); // REMOVE HEADER ROW

        pool.getConnection((err, connection) => {
            if (err) {
                console.log('Error connecting to the database:', err);
            } else {

                connection.query(query,[csvDataColl], (err, connection) => {

                })
            }
        })

        fs.unlinkSync(path);
    })

    stream.pipe(fileStream);
}

app.get('/import-users', (req, res) => {
    let query = 'SELECT id, name, age, country FROM users';
    pool.query(query, (err, results) => {
        if (err) {
            console.error('Error consulting users:', err);
            return res.status(500).send('Error consulting users');
        }
        res.json(results); // enviamos en formato JSON
    });
})


app.listen(5000, () => {
    console.log('Server is running on port 5000');
})