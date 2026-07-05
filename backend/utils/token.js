import jwt  from "jsonwebtoken"


const genToken=async(userId)=>{
    try {
        const token = await jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:"7d"})
        //node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
        return token
    } catch (error) {
        console.log(error)
    }
}

export default genToken