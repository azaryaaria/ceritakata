import express from 'express'
import pg, { Pool } from 'pg'
import 'dotenv/config'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import cookieParser from 'cookie-parser'

const app = express()

const port = 3000

app.use(express.json());
app.use(cookieParser())

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const uploadDir = path.join(__dirname, 'assets')
fs.mkdirSync(uploadDir, { recursive: true })

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, uuidv4() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (EXT[file.mimetype]) cb(null, true)
    else cb(new Error('Format harus JPG, PNG, atau WebP'))
  },
})

const requireAdmin = (req, res, next) => {
  const token = req.cookies?.token
  if (!token) return res.status(401).json({ error: 'Belum login' })

  try {
    req.admin = jwt.verify(token, process.env.KEY)
    next()
  } catch {
    res.status(401).json({ error: 'Sesi habis, silakan login lagi' })
  }
}

app.use('/uploads', express.static(uploadDir))

const client = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    host: process.env.DB_HOST,
    port: 5432,
    database: process.env.DB_DATABASE
})

app.get('/', (req, res) => {
    res.send("Hello World")
})

app.listen(port, () => {
    console.log("Berhasil dengan port: " + port)
})

app.post('/api/uji_coba', async (req, res) => {
    try {
        const {nama} = req.body
        const {rows} = await client.query(`INSERT INTO uji_coba (nama) VALUES($1) RETURNING *`, [nama])
        res.status(201).json(rows[0])
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Gagal menyimpan data' })
    }
})

app.get('/api/uji_coba', async (req, res) => {
    const { rows } = await client.query('SELECT * FROM uji_coba')
    res.json(rows)
})

app.get('/api/stories', async (req, res) => {
  try {
    const { level } = req.query
    const { rows } = await client.query(
      `SELECT b.slug, b.chapter, b.title, b.cover_url, b.minutes,
              COUNT(v.id)::int AS word_count
       FROM bab b
       LEFT JOIN vocab_word v ON v.bab_id = b.id
       WHERE b.level = $1 AND b.published
       GROUP BY b.id
       ORDER BY b.chapter`,
      [level]
    )
    res.json(rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Gagal mengambil data' })
  }
})

// API Stories Lama
// app.post('/api/stories', async (req, res) => {
//   const { slug, chapter, title, level, content, minutes = 3, coverUrl, audioUrl, published = true, vocab = [] } = req.body
//   const db = await client.connect()          // pinjam satu koneksi dari pool untuk transaksi
//   if (!title || !slug || !content) {
//     return res.status(400).json({ error: 'Judul, slug, dan isi cerita wajib diisi' })
//   }
//   try {
//     await db.query('BEGIN')

//     const { rows } = await db.query(
//       `INSERT INTO bab (slug, chapter, title, level, content, minutes, cover_url, audio_url, published)
//       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
//       [slug, chapter, title, level, content, minutes, coverUrl, audioUrl, published]
//     )
//     const bab = rows[0]

//     for (const [i, v] of vocab.entries()) {
//       await db.query(
//         `INSERT INTO vocab_word (bab_id, word, part_of_speech, meaning_id, position)
//          VALUES ($1, $2, $3, $4, $5)`,
//         [bab.id, v.word, v.partOfSpeech, v.meaningId, i]
//       )
//     }

//     await db.query('COMMIT')
//     res.status(201).json({ ...bab, word_count: vocab.length })
//   } catch (error) {
//     await db.query('ROLLBACK')
//     console.error(error)
//     if (error.code === '23505') return res.status(409).json({ error: 'Slug atau nomor bab di level ini sudah ada' })
//     if (error.code === '22P02') return res.status(400).json({ error: 'Nilai level atau jenis kata tidak valid' })
//     res.status(500).json({ error: 'Gagal menyimpan cerita' })
//   } finally {
//     db.release()
//   }
// })

// API Stories Terbaru
app.post('/api/stories', requireAdmin, upload.single('images'), async (req, res) => {
  const hapusFile = () => { if (req.file) fs.unlink(req.file.path, () => {}) }

  const { title, slug, content, level, audioUrl } = req.body

  if (!title || !slug || !content) {
    hapusFile()
    return res.status(400).json({ error: 'Judul, slug, dan isi cerita wajib diisi' })
  }

  let vocab
  try {
    vocab = JSON.parse(req.body.vocab || '[]')        // FormData hanya mengirim teks
  } catch {
    hapusFile()
    return res.status(400).json({ error: 'Format kosakata tidak valid' })
  }

  const chapter = req.body.chapter ? Number(req.body.chapter) : null
  const minutes = Number(req.body.minutes) || 3
  const published = req.body.published !== 'false'
  const coverUrl = req.file ? `/uploads/${req.file.filename}` : null

  const db = await client.connect()
  try {
    await db.query('BEGIN')

    const { rows } = await db.query(
      `INSERT INTO bab (slug, chapter, title, level, content, minutes, cover_url, audio_url, published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [slug, chapter, title, level, content, minutes, coverUrl, audioUrl || null, published]
    )
    const bab = rows[0]

    for (const [i, v] of vocab.entries()) {
      await db.query(
        `INSERT INTO vocab_word (bab_id, word, part_of_speech, meaning_id, position)
         VALUES ($1, $2, $3, $4, $5)`,
        [bab.id, v.word, v.partOfSpeech, v.meaningId, i]
      )
    }

    await db.query('COMMIT')
    res.status(201).json({ ...bab, word_count: vocab.length })
  } catch (error) {
    await db.query('ROLLBACK')
    hapusFile()                                        // gambar ikut dibuang kalau cerita gagal tersimpan
    console.error(error)
    if (error.code === '23505') return res.status(409).json({ error: 'Slug atau nomor bab di level ini sudah ada' })
    if (error.code === '22P02') return res.status(400).json({ error: 'Nilai level atau jenis kata tidak valid' })
    res.status(500).json({ error: 'Gagal menyimpan cerita' })
  } finally {
    db.release()
  }
})

app.get('/api/isi_cerita/:slug', async (req, res) => {
  try {
    const {slug} = req.params
    console.log('params:', req.params)
    const babRes = await client.query(`SELECT * FROM bab WHERE(slug = $1)`, [slug])
    if (babRes.rows.length === 0) {
      return res.status(404).json({ error: 'Cerita tidak ditemukan' })
    }
    const bab = babRes.rows[0]
    const vocabRes = await client.query(
      `SELECT word, part_of_speech, meaning_id, example
       FROM vocab_word WHERE bab_id = $1 ORDER BY position`,
      [bab.id]
    )
    res.json({ ...bab, vocab: vocabRes.rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Gagal mengambil data' })
  }
})

app.get('/api/demo_cerita', async (req, res) => {
  const dataPicker = await client.query(`SELECT title from bab`)
  const total = dataPicker.rows.length                                   // bukan Object.keys(...)

  const getRandomInteger = (min, max) => {
    min = Math.ceil(min)
    max = Math.floor(max)

    return Math.floor(Math.random() * (max - min)) + min
  }

  const randomNumber = getRandomInteger(0, total)
  const judul = dataPicker.rows[randomNumber].title                      // teks, bukan objek
  const fullData = await client.query('SELECT * FROM bab WHERE title = $1', [judul])
  const vocabPicker = await client.query(`SELECT * FROM vocab_word WHERE bab_id = $1 ORDER BY random() LIMIT 3`, [fullData.rows[0].id])
  res.json({
    cerita: fullData.rows[0],
    vocab: vocabPicker.rows
  })                                             // baris, bukan objek hasil
})

app.get('/api/total_cerita', requireAdmin, async (req, res) => {
  const {rows} = await client.query(`SELECT COUNT(id) FROM bab`)
  res.status(201).json(rows[0])
})

app.get('/api/stories_list', requireAdmin, async (req, res) => {
  const {rows} = await client.query(`SELECT * FROM bab`)
  res.status(201).json(rows)
})

app.post('/api/signup', requireAdmin, async (req, res) => {
  try {
    const {nama, email, password} = req.body
    bcrypt.hash(password, 10, async function(err, hash) {
      if(err){
        return res.status(500).json({message: err.message})
      }else{
        const data = await client.query(`INSERT INTO admin (nama, email, password) VALUES ($1, $2, $3) RETURNING *`, [nama, email, hash])
      }
      const user = data.rows[0]
      res.status(201).json({message: "Pendaftaran berhasil", user})
    });
  } catch (error) {
    console.log(error)
    res.status(500).json({message:error.message})
  }
})

app.get('/api/me', requireAdmin, (req, res) => {
  const { nama, email } = req.admin
  res.json({ nama, email })
})

app.post('/api/signout', (req, res) => {
  res.clearCookie('token', { httpOnly: true, sameSite: 'lax' })
  res.json({ message: 'Berhasil keluar' })
})

app.post('/api/signin', async (req, res) => {
  try {
    const { email, password } = req.body
    const data = await client.query(`SELECT * FROM admin WHERE email = $1`, [email])

    if (data.rowCount === 0) {
      return res.status(404).json({ message: 'Email tidak ditemukan.' })
    }

    const user = data.rows[0]
    const result = await bcrypt.compare(password, user.password)   // tanpa callback

    if (!result) {
      return res.status(401).json({ message: 'Password salah' })   // return: berhenti di sini
    }

    const token = jwt.sign({ nama: user.nama, email: user.email }, process.env.KEY, { expiresIn: '1d' })

    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge: 24 * 60 * 60 * 1000 })
    res.status(200).json({ message: 'Berhasil login' })
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: error.message })
  }
})

app.delete('/api/delete_story/:slug', requireAdmin, async (req, res) => {
  try {
    const { slug } = req.params
    const result = await client.query('DELETE FROM bab WHERE slug = $1', [slug])

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Cerita tidak ditemukan' })
    }

    res.status(204).end()          // 204 = berhasil, tidak ada isi untuk dikirim balik
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Gagal menghapus cerita' })
  }
})

app.get('/api/quiz/:slug', async (req, res) => {
  try {
    const { slug } = req.params

    const babRes = await client.query(
      'SELECT id, title FROM bab WHERE slug = $1 AND published',
      [slug]
    )
    if (babRes.rowCount === 0) {
      return res.status(404).json({ error: 'Cerita tidak ditemukan' })
    }
    const bab = babRes.rows[0]

    const { rows } = await client.query(
      `SELECT id, question, options
       FROM quiz_question
       WHERE bab_id = $1
       ORDER BY position, id`,
      [bab.id]
    )

    res.json({ title: bab.title, questions: rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Gagal mengambil kuis' })
  }
})


app.post('/api/quiz/:slug', requireAdmin, async (req, res) => {
  const { quiz } = req.body

  const valid = Array.isArray(quiz) && quiz.every((q) =>
    typeof q.question === 'string' && q.question.trim() &&
    Array.isArray(q.options) && q.options.length >= 2 &&
    q.options.every((o) => typeof o === 'string' && o.trim()) &&
    Number.isInteger(q.answerIndex) &&
    q.answerIndex >= 0 && q.answerIndex < q.options.length
  )
  if (!valid) {
    return res.status(400).json({ error: 'Soal kuis tidak lengkap atau formatnya salah' })
  }

  try {
    const babRes = await client.query('SELECT id FROM bab WHERE slug = $1', [req.params.slug])
    if (babRes.rowCount === 0) {
      return res.status(404).json({ error: 'Cerita tidak ditemukan' })
    }
    const babId = babRes.rows[0].id

    const db = await client.connect()
    try {
      await db.query('BEGIN')
      await db.query('DELETE FROM quiz_question WHERE bab_id = $1', [babId])

      for (const [i, q] of quiz.entries()) {
        await db.query(
          `INSERT INTO quiz_question (bab_id, question, options, answer_index, explanation, position)
           VALUES ($1, $2, $3::jsonb, $4, $5, $6)`,
          [babId, q.question.trim(), JSON.stringify(q.options.map((o) => o.trim())),
           q.answerIndex, (q.explanation || '').trim(), i]
        )
      }

      await db.query('COMMIT')
      res.status(201).json({ message: 'Kuis berhasil disimpan', jumlah: quiz.length })
    } catch (error) {
      await db.query('ROLLBACK')
      throw error                      // diteruskan ke catch di luar
    } finally {
      db.release()
    }
  } catch (error) {
    console.error(error)
    if (error.code === '23514') {
      return res.status(400).json({ error: 'Soal kuis tidak valid (jumlah pilihan atau nomor jawaban salah)' })
    }
    res.status(500).json({ error: 'Gagal menyimpan kuis' })
  }
})

app.post('/api/quiz/:slug/check', async (req, res) => {
  try {
    const { answers } = req.body
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({ error: 'Format jawaban tidak valid' })
    }

    const babRes = await client.query(
      'SELECT id FROM bab WHERE slug = $1 AND published',
      [req.params.slug]
    )
    if (babRes.rowCount === 0) {
      return res.status(404).json({ error: 'Cerita tidak ditemukan' })
    }

    const { rows } = await client.query(
      `SELECT id, answer_index, explanation
       FROM quiz_question
       WHERE bab_id = $1
       ORDER BY position, id`,
      [babRes.rows[0].id]
    )

    const results = rows.map((q) => {
      const chosen = answers[q.id]                      // nomor pilihan yang diklik untuk soal ini
      return {
        questionId: q.id,
        correct: Number.isInteger(chosen) && chosen === q.answer_index,
        correctIndex: q.answer_index,
        explanation: q.explanation,
      }
    })

    res.json({
      score: results.filter((r) => r.correct).length,
      total: results.length,
      results,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Gagal memeriksa jawaban' })
  }
})


export default client