import { ErrorCode } from '@/auth/domain/exceptions/error-code.enum';
import { DomainException } from '@/common/domain/domain.exception';

/** Сообщает, что роли попытались назначить несуществующее разрешение. */
export class UnknownPermissionException extends DomainException {
  constructor() {
    super('Unknown permission');
  }

  public getErrorCode(): string {
    return ErrorCode.UNKNOWN_PERMISSION;
  }
}
