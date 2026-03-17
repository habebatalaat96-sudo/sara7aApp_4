
import express from 'express'
import { databaseConnection } from './database/index.js'
import { env } from '../config/env.service.js'
import { globalErrorHandler } from './common/utils/response/index.js'

import { userModel } from './database/model/user.model.js'

import authRouter from './modules/auth/auth.controller.js'

import cors from 'cors'
import { connectRedis } from './database/redis/redis.connect.js'
import { redis_client } from './database/redis/redis.connect.js'

export const bootstrap = async () => {


  const app = express()
  await databaseConnection()

  await connectRedis()

await redis_client.set("name" ,"sara7aApp" ,{EX:20})
const data = await redis_client.get("name")
await redis_client.del("name")
console.log(data);


  app.use(express.json())
  app.use(cors())
  app.use('/users', authRouter)


  app.use('{dummy}', (req, res) => res.status(404).json({ message: `invalid route: ${req.originalUrl}` }))

  app.use(globalErrorHandler)
  app.listen(env.port, () => {
    console.log("server is running");

  })
}  