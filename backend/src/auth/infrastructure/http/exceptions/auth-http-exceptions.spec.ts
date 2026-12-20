import { ForbiddenException } from "./forbidden.exception";
import { InvalidSessionException } from "./invalid-session.exception";
import { MissingBearerTokenException } from "./missing-bearer-token.exception";

describe("auth HTTP exceptions", () => {
  it.each([
    [new MissingBearerTokenException(), 401, "UNAUTHENTICATED"],
    [new InvalidSessionException(), 401, "INVALID_SESSION"],
    [new ForbiddenException(), 403, "FORBIDDEN"],
  ])("%s has a status and an error code", (exception, status, errorCode) => {
    expect(exception.getStatus()).toBe(status);
    expect(exception.getErrorCode()).toBe(errorCode);
  });
});
