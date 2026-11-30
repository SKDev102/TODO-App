import express from 'express'   
import path from 'path'
import { fileURLToPath } from 'url'
import todoRoutes from './routes/todoRoutes.js'
import authRoutes from './routes/authRoutes.js'
import authMiddleware from './middleware/authMiddleware.js'

const app = express()
const PORT = process.env.PORT_NUMBER || 8000

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


app.use(express.json())

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "login.html"))
})

app.use('/tasks',authMiddleware, todoRoutes)

app.use(express.static(path.join(__dirname, "../frontend")))

app.use('/auth', authRoutes)


app.listen(PORT, () => {
    console.log(`Server started at http://localhost:${PORT}`)
})