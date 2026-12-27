import pg from 'pg'
const {Client} = pg

const client = new Client({
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    host: process.env.DB_HOST,
    port: 5432,
    database: process.env.DB_DATABASE
})

export {client}