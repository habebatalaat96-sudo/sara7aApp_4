import mongoose from "mongoose";

const revokeTokenSchema =new mongoose.Schema({

    tokenId :{
        type :String ,
        required : true 
    },

     userId :{
        type :mongoose.Schema.Types.ObjectId ,
        required : true ,
       ref : "user"
    },
    expiredAt :{
        type :Date ,
        required : true
    }}
,
   {
    timestamps : true ,
    strictQuery:true
})

revokeTokenSchema.index({expiredAt:1} ,{expireAfterSeconds:0})

export const revokeTokenModel = mongoose.model("revokeToken" , revokeTokenSchema)

