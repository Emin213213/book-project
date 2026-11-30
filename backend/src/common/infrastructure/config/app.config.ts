
 import {registerAs} from '@nestjs/config'
 import * as process from "node:process";
 import path from "node:path";

 export  const appConfig = registerAs('app',() => ({
     host:process.env.APP_URL ?? 'http://localhost',
     tempStorage: path.join(process.cwd(), process.env.TEMP_UPLOAD_DIR??'temp'),
     storage:path.join(process.cwd(), process.env.UPLOAD_DIR??'storage'),
     mail: {
         host: process.env.MAIL_HOST ?? 'localhost',
         port: parseInt(process.env.MAIL_PORT ?? '1025'),
         from: process.env.MAIL_FROM ?? '"Book Shop" <noreply@bookshop.com>',
     },
     redis:{
         url:process.env.REDIS_URL ?? 'redis://localhost:6379',
     }
 }))