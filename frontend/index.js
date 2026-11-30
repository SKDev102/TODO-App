const addTaskBtn = document.getElementById("addTaskBtn")
const addTaskBox = document.getElementById("addTaskBox")
const taskContainer = document.getElementById("taskContainer")
const taskCompleted = document.getElementsByClassName("taskCompleted")
const progressBar = document.getElementById("progressBar")
const progressText = document.getElementById("progressText")
const welcomeText = document.getElementById("welcomeText")
let globalTaskCount = 0
let globalTaskCompleted = 0
let taskElementID = 0
const token = localStorage.getItem('token')
let completeColor = "rgb(64, 197, 64)"
let deletColor = "rgb(212, 65, 65)"

//Display Initial Logic
async function displayTask()
{
    const getTasks = await fetch('tasks/data', {
        method: "GET",
        headers: {'Authorization': token}
    })
    const response = await getTasks.json()

    let username = response.username
    welcomeText.textContent =  `WELCOME, ${username}`

    let taskList = response.tasks
    taskList.forEach(task => {
        createTask(task.id, task.task, task.completed)
    })

    updateProgressBar();
}

//Task Creation
function createTask(id, task, completed)
{
    const taskDisplay = document.createElement("div")
    taskDisplay.classList.add("taskDisplay")
    taskDisplay.id = `taskDisplay${id}`

    const taskTextContainer = document.createElement("div")
    taskTextContainer.classList.add("taskTextContainer")

    const taskText = document.createElement("p")
    taskText.classList.add("taskText")
    taskText.textContent = task

    const taskComplete = document.createElement("button")
    if(completed)
    {
        taskComplete.classList.add("taskCompleteTrue")
        globalTaskCompleted++
    }
    else
    {
        taskComplete.classList.add("taskComplete")
    }
    taskComplete.type = "button"
    taskComplete.id = `taskComplete${id}`

    const taskDelete = document.createElement("button")
    taskDelete.classList.add("taskDelete")
    taskDelete.type = "button"
    taskDelete.id = `taskDelete${id}`

    taskTextContainer.appendChild(taskText)
    taskDisplay.appendChild(taskTextContainer)
    taskDisplay.appendChild(taskComplete)
    taskDisplay.appendChild(taskDelete)

    taskContainer.appendChild(taskDisplay)
    globalTaskCount++

    return
}

displayTask();


function parseTaskID(id)
{
    return id.replace(/\D/g, "")
}

//Progress Bar logic
function updateProgressBar()
{
    let newValue = globalTaskCount === 0 ? 0 : Math.round((globalTaskCompleted / globalTaskCount) * 100)
    if(newValue < 0)
    {
        return
    }
    progressBar.value = newValue
    progressText.textContent = `${newValue}%`
}

taskContainer.addEventListener("click", async (event) => {
    const id = event.target.id
    if(id.includes("taskComplete"))
    {
        let completed;
        const buttonComplete = document.getElementById(id)
        const task_id = parseTaskID(id)
        if(buttonComplete.classList.contains("taskComplete"))
        {
            buttonComplete.classList.replace("taskComplete", "taskCompleteTrue")
            globalTaskCompleted++
            completed = true
        }
        else if(buttonComplete.classList.contains("taskCompleteTrue"))
        {
            buttonComplete.classList.replace("taskCompleteTrue", "taskComplete")
            globalTaskCompleted--
            completed = false
        }

        const updateTask = await fetch('/tasks/data', {
            method: "PUT",
            headers: {
                'Content-type': "application/json",
                'Authorization': token
            },
            body: JSON.stringify({
                completed : completed,
                task_id: Number(task_id)
            })
        })
        const response = await updateTask.json()

        if(response.ok)
        {
            console.log(response.message)
        }
        else
        {
            console.error(response.message)
        }

    }
    else if(id.includes("taskDelete"))
    {
        let deleted;
        const buttonDelete = document.getElementById(id)
        const task_id = parseTaskID(id)
        const deletTask = await fetch('/tasks/data',{
            method: "DELETE",
            headers: {
                'Content-type' : 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({task_id: task_id})
        })

        const response = await deletTask.json()

        if(response.ok)
        {
            console.log(response.message)
            globalTaskCount--
            if(response.completed == 1){globalTaskCompleted--}
        }
        else
        {
            console.error(response.message)
        }

        const taskDisplay = document.getElementById(`taskDisplay${task_id}`)
        taskDisplay.remove()
        
    }

    
    updateProgressBar()
})



//Posting task to server
async function postTaskToPage()
{
    const task = addTaskBox.value
    if(task.trim() == "")
    {
        return
    }

    const sendTask = await fetch('/tasks/data',
        {
            method: "POST",
            headers: {
                "content-type" : "application/json",
                "Authorization": token
            },
            body: JSON.stringify({
                task : task
            })
        }
    )

    const response = await sendTask.json()


    if(response.ok)
    {
        console.log(response.message)
    }
    else
    {
        console.error(response.message)
    }

    const newTask = response.newTask

    createTask(newTask.task_id, newTask.task, newTask.completed)

    addTaskBox.value = ""  
    updateProgressBar()
}
