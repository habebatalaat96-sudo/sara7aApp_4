import { env } from "../../../config/index.js"

import jwt from 'jsonwebtoken'
import { UnauthorizedException } from "../utils/response/index.js"
import { decodeToken } from "../security/security.js"
import fs from "fs"
import { userModel } from "../../database/index.js"
import { revokeTokenModel } from "../../database/model/revokeToken.model.js"
import { get } from "../../database/redis/redis.service.js"
const publickey = fs.readFileSync("./public.key", "utf-8")
export const auth = async (req, res, next) => {


    let { authorization } = req.headers
    if (!authorization) {
        UnauthorizedException("un authorized")
    }

    let decoded = jwt.decode(authorization)

    let decodedData = decodeToken(authorization, decoded)
    const user = await userModel.findById(decodedData.id)

    
    if (!user) {
        UnauthorizedException("user not found")
    }

    if(user?.changeCredential?.getTime() > decoded.iat * 1000){
        throw new Error ("inValid token payload")
    }

    const revokeToken = await get(`revoke_token::${user._id}::${decoded.jti}`)

    if(revokeToken){
                throw new Error ("inValid token revoke")

    }
    
    req.user = user
    req.decoded = decodedData 
    next()
}