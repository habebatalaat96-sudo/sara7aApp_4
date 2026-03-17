import jwt from 'jsonwebtoken'
import { env } from '../../../config/index.js'
import {randomUUID} from "crypto"

export const generate_token = (user)=>{


    const jwtid = randomUUID()
    let signature = undefined
            let audience = undefined
            switch (user.role) {
                case "0":
                    signature = env.adminSignature
                    audience = "Admin"
                    break
    
                default:
                    signature = env.userSignature
                    audience = "User"
                    break
            }
    
            console.log(signature);
    
              let token = jwt.sign({ id: user._id }, signature, {
                            expiresIn: 30*60,
                            // // notBefore:"30s", // after 30 s hysht3l ,
                            // issuer: host,  // ana 5arg mneen ,
                            jwtid
                        })
                        return token
}

export const decodeToken =(token , decoded)=>{

    let signature = undefined

switch (decoded.aud){
    case "Admin":
        signature = env.adminSignature
        break

    default:
        signature = env.userSignature
        break    
}

console.log(signature);

let decodedData = jwt.verify(token , signature)
return decodedData
}