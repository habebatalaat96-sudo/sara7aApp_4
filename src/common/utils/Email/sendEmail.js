import { createTransport } from "nodemailer"
import { env } from "../../../../config/index.js"


export const sendEmail =async ({
    to , subject , html , attachments = []
} = {}) =>{

const transporter = createTransport({
    service : "gmail" ,

    auth:{
        user:EMAIL ,
        pass:PASSWORD
    }
})

const info = await transporter.sendMail({
    from: `bebo ${EMAIL}` ,
    to,
    html,
    attachments
})

console.log("message sent " , info.messageId);
return info.accepted.length ? true : false
}

export const generateOTP = async () =>{

    return Math.floor(100000* Math.random()*900000)
}