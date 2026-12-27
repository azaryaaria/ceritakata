import express from 'express'
import multer from 'multer'
import path from 'path'
import {v4 as uuid4} from 'uuid'
import client from 'server.js'

const app = express()

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './assets')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = uuidv4()
    const ext = path.extname(file.originalname)
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g,'s')
    cb(null, `${baseName}-${uniqueSuffix}${ext}`)
  } 
})

const upload = multer({ storage: storage })

app.post('/add-story', upload.single("images"), async (req, res) => {
    try {
        await client.query("BEGIN")

        // const {}

        await client.query("COMMIT")

    } catch (error) {
        res.error
    }
})

export default app