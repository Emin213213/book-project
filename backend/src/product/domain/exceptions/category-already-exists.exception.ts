import {DomainException} from "@/common/domain/domain.exception";
import {ErrorCode} from "@/product/domain/exceptions/error-code.enum";


export class  CategoryAlreadyExistsException extends  DomainException {

    constructor() {
        super('Category already exist');
    }

    getErrorCode(): string {
        return ErrorCode.CATEGORY_ALREADY_EXIST
    }

}