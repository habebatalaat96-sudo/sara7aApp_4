import { generate_token, ProviderEnums, SuccessResponse, UnauthorizedException } from "../../common/index.js";
import { ConflictException, NotFoundException } from "../../common/utils/response/index.js";
import { userModel } from "../../database/index.js";
import { findOne, findById ,create,deleteMany } from "../../database/database.service.js";
import { hash, compare } from "bcrypt"
import jwt from 'jsonwebtoken'
import { generateHash, compareHash  } from "../../common/index.js";
import fs from "fs"
import { env } from "../../../config/index.js";
import {OAuth2Client} from 'google-auth-library';
import cloudinary from "../../common/utils/cloudinary.js";
import { model } from "mongoose";
import { revokeTokenModel } from "../../database/model/revokeToken.model.js";
import { deleteKey, get, get_key, get_otp, keys, revoked_key, setValue } from "../../database/redis/redis.service.js";
import { generateOTP, sendEmail } from "../../common/utils/Email/sendEmail.js";

const publickey = fs.readFileSync("./public.key")
const privatekey = fs.readFileSync("./private.key")


export const signup = async (req ,res,next) => {

    console.log(req.file);
    

    let { userName, email, password } = req.body

    let existUser = await findOne({ model: userModel, filter: { email } })
    if (existUser) {
        return ConflictException({ message: "user already exist" })
    }

    // const salt = await bcrypt.getSalt(+env.salt , "a")
    // let hashedPassword = await hash(password ,+ env.salt)
    // let hashedPassword = await argon2.hash(password)



//     let arr = []
// for (const file of req.file) {
//      arr.push(file.path)
// }

// const {secure_url , public_id} = await cloudinary.uploader.upload(req.file.path ,
// {    folder : "sara7aApp/user" ,
//     // public_id: "habeba" 
//     use_filename : true ,
//     unique_filename : false , // nfs el filename
//     resource_type :"image"
// })
    let hashedPassword = await generateHash(password)


    let addUser = await userModel.insertOne({
         userName, email, password:hashedPassword , 
        //  profilePicture : req.file.attachment.path ,
        //  coverPicture : req.files.attachments
        })

        const otp = await generateOTP()


        await sendEmail({
            to:email ,
            subject : "welcome to sara7aApp",
            otp:generateHash(otp)
        })

        
       await setValue({key:get_otp({email}) ,value : otp , ttl : 60} )



SuccessResponse({res , status : 201 , message : "success", data :addUser})}







export const login = async (data) => {

    let { email, password } = data
    //     let existUser = await userModel.findOne({email , password ,provider:ProviderEnums.System }).select("-password -_id")

    let existUser = await findOne({ model: userModel, filter: { email, provider: ProviderEnums.System } })
    if (existUser) {

       let token = generate_token(existUser)
        

        // const isMatched = await compare(password , existUser.password)
        // const isMatched = await argon2.verify(existUser.password , password)


        const isMatched = await compareHash(password, existUser.password)
        if (isMatched) {
            // let token = jwt.sign({id : existUser._id } , privatekey , {algorithm : 'RS256'})
          

            return { existUser, token }
        }
    }

    return NotFoundException({ message: "user not found" })
}



export const signupGoogle = async (data)=>{

const client = new OAuth2Client();
  const ticket = await client.verifyIdToken({
      idToken: data.idToken,
      audience: "123169390463-9tsj7urlbaatqlrf7fdgp8i2lu23vhmv.apps.googleusercontent.com",  
  });
  const payload = ticket.getPayload();
  console.log(payload);

  const {email , email_verified , name , picture} = payload

  let user = await findOne({model:userModel , filter: {email}})
  if(!user) {
    user = await create({
        model:userModel ,
        data:{
            email , 
            confirmed: email_verified,
            userName:name ,
            profilePicture : picture ,
            provider : ProviderEnums.Google
        }
    })
  }


}



export const getProfile = async (req,res,next) => {


    const key = `profile :: ${req.user._id}`
    const userExist = await get(key)
    if(userExist){
        return SuccessResponse({res , data:userExist})
    }

    await setValue ({key , value : req.user , ttl:60})
    SuccessResponse ({res , data:req.user})
    // let userData = await findById({ model: userModel, id: userId })
    // return userData
}


export const refreshToken = async (token) => {

    let decode = decodeRefresh(token)

    let freshSignature = undefined
    let audience = undefined
    switch (existUser.role) {
        case "0":
            freshSignature = env.AdminRouteRefresh
            audience = "Admin"
            break

        default:
            freshSignature = env.UserRouteRefresh
            audience = "User"
            break
    }

    return { freshSignature }

}


export const shareProfile = async (req ,res,next) => {


    const {id} = req.params

    const user = await findById({ model: userModel, id, select :"-password" })

    if(!user){

        throw new Error("user not exist")
    }
    SuccessResponse({res , data: user})
}

export const updateProfile = async (req ,res,next) => {


    const {firstName ,lastName, gender} = req.body
    console.log(req.body);
    

    const user = await userModel.findByIdAndUpdate( req.userId , {firstName ,lastName, gender} , { new: true })

    if(!user){

        throw new Error("user not exist")
    }

    await deleteKey(`profile :: ${req.user._id}`)
    SuccessResponse({res , data: user})
}

export const updatePassword = async (req ,res,next) => {


    const {newPassword ,oldPassword} = req.body
    console.log(req.body);

    const user = await userModel.findById(req.userId)
    if(!user){
        throw new Error("user not found")
    }
    if(!compareHash(oldPassword , user.password)){
        throw new Error ("inValid old password")
    }
    
    const hash= await generateHash(newPassword)
 
    user.password = hash

    await user.save()
    SuccessResponse({res })
}



export const logout = async (req ,res,next) => {
const {flag} = req.query

// const user = await userModel.findById(req.userId)
if(flag==="all"){
    req.user.changeCredential = new Date()
    await req.user.save()

    // await deleteMany({model:revokeTokenModel , filter:{userId:req.user._id}})

    await deleteKey(await keys(get_key({userId:req.user._id})))
}else{


    await setValue({
        key: revoked_key({userId : req.user._id , jti : req.decoded.jti})  ,
        value: `${req.decoded.jti}` ,
        ttl : req.decoded.exp - Math.floor(Date.now()/1000)
    })


    // await create({
    //     model: revokeTokenModel ,
    //     data:{
    //         tokenId : req.decoded.jti,
    //         userId:req.user._id,
    //         expiredAt : new Date(req.decoded.exp *1000)
    //     }
    // })
}

    SuccessResponse({res })
}

export const confirmedOTP = async (req ,res,next) => {

    const {email , code} = req.body


    const otpValue = await get(get_otp({email}))

    if(!otpValue){
        throw new Error("otp expired");
        
    }
    
    if (!compareHash(code , otpValue)){
        throw new Error("invalid otp");
        
    }
    const user = await userModel.findOneAndUpdate({email} , {confirmed:true})
    await deleteKey(get_key({email}))

        SuccessResponse({res , message:"otp resend successfully" })

}
