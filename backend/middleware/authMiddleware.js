import jwt from 'jsonwebtoken'

function authMiddleware(req, res, next)
{
    const token = req.headers['authorization']

    if(!token)
    {
        res.status(401).json({message: "Token not Provided"})
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if(err){
            res.status(401).json({message: "Invalid Token"})
        }
        req.userId = decoded.id

        next()
    })
}

export default authMiddleware