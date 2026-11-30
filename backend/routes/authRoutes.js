import express from 'express'
import db from '../data/db.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const router = express.Router()

router.get('/', (req, res) => {
    console.log("working")
    res.sendStatus(200)
})

router.post('/register', (req, res) => {
    const {username, email, password} = req.body

    try{
        const checkUser = db.prepare(`SELECT * FROM users WHERE email = ?`)
        const checkResult = checkUser.get(email)

        //Checking if user exist
        if(checkResult !== undefined)
        {
            return res.status(409).json({message: "User Already Exists!"})
        }

        //Checking if the username is unique
        const checkUsername = db.prepare(`SELECT * FROM users WHERE username = ?`)
        const usernameResult = checkUsername.get(username)

        if(usernameResult !== undefined)
        {
            return res.status(409).json({message: "Username is Taken!, Try another one."})
        }

        //Adding the User with hashed password
        const passwordCrypt = bcrypt.hashSync(password, 8)
        const insertUser = db.prepare(`INSERT INTO users (username, email, password) VALUES (?, ?, ?)`)
        const result = insertUser.run(username, email, passwordCrypt)

        //Create the initial TODO
        let firstTask = "Green to COMPLETE and Red to DELETE the task ---------------- Hover Over Here ->"
        const initTODO = db.prepare(`INSERT INTO tasks (user_id, task, completed) VALUES (?, ?, ?)`)
        initTODO.run(result.lastInsertRowid, firstTask, 0)

        //Creating a Token
        const token = jwt.sign({id: result.lastInsertRowid}, process.env.JWT_SECRET, {expiresIn: '24h'})

        res.status(200).json({token : token, message: "Resgitered Succesfully!"})
    }
    catch(err)
    {
        console.log(err.message)
        res.sendStatus(503)
    }
})

router.post('/login', (req, res) => {
    const {usernameOrEmail, password} = req.body
    const isUsername = usernameOrEmail.includes('@') ? 'email' : 'username'

    
    try{
        //Checking for user's existence
        const checkUser = db.prepare(`SELECT * FROM users WHERE ${isUsername} = ?`)
        const user = checkUser.get(usernameOrEmail)
        
        if(user === undefined)
        {
            return res.status(409).json({message: "User Does Not Exist!"})
        }

        //Checking the password
        const passwordValid = bcrypt.compareSync(password, user.password) 
        if(passwordValid == false)
        {
            return res.status(409).json({message: "Password is Incorrect!"})
        }

        //creating token
        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET, {expiresIn: '24h'})

        res.status(200).json({token : token, message: "Logged Succesfully!"})
    }
    catch(err)
    {
        console.error(err.message)
        res.sendStatus(503)
    }
    
})

export default router