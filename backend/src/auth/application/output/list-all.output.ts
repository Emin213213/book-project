import {Role} from "@/auth/domain/entities/role.entity";

export class ListAllOutput {

    constructor(
        public roles: Role[],
        public total: number,
        public page: number,
        public per_page: number
    ) {
    }


}