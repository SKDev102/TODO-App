import express from 'express'
import db from '../data/db.js'
import fs from 'fs/promises'
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const taskFile = path.join(__dirname, "../data", "tasks.jsonl")
// FUNCTIONS

async function readTask(user_id)
{
    try
    {
        const getTasks = db.prepare(`SELECT * FROM tasks WHERE user_id = ?`)
        const result = getTasks.all(user_id)
        return result
    }
    catch(err)
    {
        console.error(err.message)
        throw err
    }
}


async function addTask(user_id, task)
{
    /////
}


router.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, "../../frontend", "index.html"))
})


router.get('/data', async (req, res) => {
    /*
    const tasks = await readTask()
    res.status(200).json(tasks)
    */
    const tasks = await readTask(req.userId)
    let username
    try{
        const userName = db.prepare(`SELECT * FROM users WHERE id = ?`)
        const user = userName.get(req.userId)
        username = user.username
    }
    catch(err)
    {
        console.error(err.message)
        throw err
    }

    return res.status(200).json({message : "here is the task", tasks: tasks, username: username})
})

router.post('/data', async (req, res) => {
    /*
    const {task} = req.body

    if(!task || task.trim() == "")
    {
        return res.status(400).json({message : "Tasks cannot be empty"})
    }

    const data = {
        id : Date.now(),
        task : task.trim(),
        completed: false
    }

    await saveTasks(data)

    res.status(200).json({
        message : "Saved Successfully",
        newTask : data
    })
        */

    const task = req.body.task
    const user_id = req.userId
    let task_id;
    try{
        const user = db.prepare(`INSERT INTO tasks (user_id, task) VALUES (?, ?)`)
        const addtask = user.run(user_id, task)
        task_id = addtask.lastInsertRowid
    }
    catch(err)
    {
        console.error(err.message)
        throw err
    }

    res.status(200).json({ok: true, message: "Task Added Succesfullt", newTask : {task : task, completed: 0, task_id: task_id}})

})

router.put('/data', (req, res) => {
    let {completed, task_id} = req.body
    const user_id = req.userId
    completed = completed ? 1 : 0

    try{
        const updateTable = db.prepare(`UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?`)
        const result = updateTable.run(completed, task_id, user_id)
    }
    catch(err){
        console.error(err.message)
        throw err
    }
    res.status(200).json({ok: true, message : "Task updated Successfully"})
})

router.delete('/data', (req, res) => {
    const task_id = req.body.task_id
    const user_id = req.userId
    let completed
    try{
        completed = db.prepare(`SELECT completed FROM tasks WHERE id = ? AND user_id = ?`).get(task_id, user_id)
        const deleteTask = db.prepare(`DELETE FROM tasks WHERE id = ? AND user_id = ?`)
        const result = deleteTask.run(task_id, user_id)
    }   
    catch(err)
    {
        console.error(err.message)
        throw err
    }
    res.status(200).json({ok: true, message: "Task Deleted Successfully!", completed: completed.completed})
})

export default router