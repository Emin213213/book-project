import {DomainException} from "@/common/domain/domain.exception";
import {ErrorCode} from "@/product/domain/exceptions/error-code.enum";


export class  CategoryNotExistException extends  DomainException {

    constructor() {
        super('Category not exist');
    }

    getErrorCode(): string {
        return ErrorCode.CATEGORY_NOT_EXIST
    }

}