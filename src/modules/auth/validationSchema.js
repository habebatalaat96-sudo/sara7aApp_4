import joi from "joi"
import { general_rules } from "../../common/utils/generalRules.js"
import { GenderEnums } from "../../common/enums/enum.service.js"



export const signUpSchema = {

    body : joi.object({
        userName: joi.string().not("ali"),
        password: general_rules.password.required(),
        cPassword: general_rules.cPassword.required(),

        email: general_rules.email.required(),
        // age:joi.number().min(20).max(40).integer().positive() ,
        gender : joi.string().valid(...Object.values(GenderEnums)),
        
    }).required() ,
// file: general_rules.file.required()
// files: joi.array().max(2).items(general_rules.files.required())


    // files:joi.object({
    //     attachment : joi.array().max(1).items(general_rules.file.required()).required(),
    //     attachments : joi.array().max(2).items(general_rules.files.required()).required(),

    // }).required()
}

    
export const loginSchema = {

    body : joi.object({
        password: joi.string().required(),
        email: joi.string().required()


    }).required()    ,

    query : joi.object({
        x: joi.string().required()

    }).required()    
}

export const shareProfileSchema = {

    params : joi.object({
        id: general_rules.id.required()


    }).required()    ,

    
}

export const updateProfileSchema = {

    body : joi.object({
        firstName: joi.string().not("ali"),
        lastName: joi.string().not("ali"),
        gender : joi.string().valid(...Object.values(GenderEnums)),


    }).required()    ,

    
}

export const updatePasswordSchema = {

    body : joi.object({
        newPassword: general_rules.password.required(),
            cPassword: joi.string().valid(joi.ref("newPassword")),
        
        oldPassword: general_rules.password.required(),
    }).required()    ,

    
}