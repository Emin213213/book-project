import type {Request} from "express";
import {User} from "@/auth/domain/entities/user.entity";

 export interface AuthenticatedRequestType extends  Request{
    auth:{
        user:User
    }
}