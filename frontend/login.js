const loginOrRegisterBtn = document.getElementById("loginOrRegisterBtn")
const loginOrRegisterText = document.getElementById("loginOrRegisterText")
const loginBtn = document.getElementById("loginBtn")
const loginOrRegisterBtnLabel = document.getElementById("loginOrRegisterBtnLabel")
const usernameBox = document.getElementById("username")
const emailBox = document.getElementById("email")
const passwordBox = document.getElementById("password")
const usernameOrEmail = document.getElementById("usernameOrEmail")
const forMsgText = document.getElementById("forMsgText")
const forMsg = document.getElementById("forMsg")
let isRegister = false
let usernameLength = 10
let passwordLength = 8

loginOrRegisterBtn.addEventListener("click", () => {
    loginOrRegisterText.textContent = isRegister? "Login" : "Register";
    loginOrRegisterBtnLabel.textContent = isRegister? "Don't Have an Account" : "Already Have an Account?"
    loginBtn.textContent = isRegister? "Login" : "Register"
    loginOrRegisterBtn.textContent = isRegister? "Register" : "Login"
    usernameBox.hidden = isRegister? true : false
    emailBox.hidden = isRegister? true : false
    usernameOrEmail.hidden = isRegister? false : true
    isRegister = isRegister? false : true
    forMsgText.hidden = true
})


function checkEmail(email)
{
    let secondhalf = email.slice(email.indexOf("@"), email.length)
    if(secondhalf == "@gmail.com")
    {
        return true
    }
    return false
}



loginBtn.addEventListener("click", async () => {
    let result

    if(isRegister)
    {
        if(usernameBox.value == "" || emailBox.value == "" || passwordBox.value == "")
        {
            forMsgText.hidden = false
            forMsg.textContent = "Enter all the fields!"
            return
        }
        const user = usernameBox.value
        const email = emailBox.value
        const pass = passwordBox.value

        const emailCheck = checkEmail(email)
        if(!emailCheck)
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = "Invalid Email!"
            return
        }
        if(user.length > usernameLength)
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = "Username if Too Big!, Should be within 10 letters"
            return
        }
        if(pass.length < passwordLength)
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = "Password should be atleast 8 Characters!"
            return
        }

        
        const response = await fetch('/auth/register', {
            method: 'POST',
            headers: {'content-type' : 'application/json'},
            body: JSON.stringify({username : user, email : email, password: pass})
        })
        result = await response.json()
        if(response.ok)
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#3ec26c";
            forMsg.textContent = result.message
        }
        else
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = result.message
            return
        }
    }
    else
    {

        if(usernameOrEmail.value == "" || passwordBox.value == "")
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = "Enter all the fields!"
            return
        }
        const userOrEmail = usernameOrEmail.value
        const pass = passwordBox.value



        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: {'content-type' : 'application/json'},
            body: JSON.stringify({usernameOrEmail : userOrEmail, password: pass})
        })
        result = await response.json()
        if(response.ok)
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#3ec26c";
            forMsg.textContent = result.message
            
        }
        else
        {
            forMsgText.hidden = false
            forMsgText.style.backgroundColor = "#d93651";
            forMsg.textContent = result.message
            return
        }
    }
    if(result.token)
    {
        const token = result.token
        localStorage.setItem('token', token)
        window.location.href = 'index.html'
    }
})
