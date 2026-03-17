import { createClient } from "redis";

export const redis_client = createClient({
  url: "rediss://default:Afa0AAIncDJiZDc0OGJiMmFkNzI0ZWQwOGU2MGUzYTEzZjBkNjU3M3AyNjMxNTY@faithful-asp-63156.upstash.io:6379"
});

export const connectRedis = async () =>{

    await redis_client.connect()
    .then(()=>{
        console.log("connected to redis successfully");
        
    }).catch((err)=>{
        console.log("failed to connect to redis" , err);
        
    })
}