import {redis_client} from "./redis.connect.js"

export const revoked_key = ({userId , jti})=>{

    return `revoke_token::${userId}::${jti}`
}

export const get_key =({userId})=>{
    return `revoke_token::${userId}`
}

export const get_otp =({email})=>{
    return `otp :: ${email}`

}

export const setValue = async ({key , value ,ttl})=>{

    try {

        const data = typeof value == "string" ? value : JSON.stringify(value)
        return ttl? await redis_client.set(key , value , {EX: ttl}) : await redis_client.set(key , value)// lazm ykon string
    }


    catch {
        console.log("fail to set operation");
        
    }
}



export const update = async ({key , value ,ttl})=>{

    try {

        if(!await redis_client.exists(key)) return 0
        return await setValue({key , value ,ttl})
    }


    catch {
        console.log("fail to update operation");
        
    }
}

export const get = async (key)=>{

    try {

        try {
            return JSON.parse(await redis_client.get(key))
        } catch (error) {
            return await redis_client.get(key)
        }
    }
    catch {
        console.log("fail to update operation");
        
    }
}

export const ttl = async (key)=>{

    try {

        return await redis_client.ttl(key)
    }


    catch {
        console.log("fail to ttl operation");
        
    }
}


export const exists = async (key)=>{

    try {
        return await redis_client.exists(key)
    }
    catch {
        console.log("fail to exists operation"); 
    }
}

export const expire = async ({key , ttl})=>{

    try {
        return await redis_client.expire(key , ttl)
    }
    catch {
        console.log("fail to expire operation"); 
    }
}

export const deleteKey = async (key)=>{

    try {

        if (!key.length) return 0
        return await redis_client.del(key)
    }
    catch {
        console.log("fail to delete operation"); 
    }
}

export const keys = async (pattern)=>{

    try {

        return await redis_client.keys(`${pattern}*`)
    }
    catch {
        console.log("fail to get keys operation"); 
    }
}