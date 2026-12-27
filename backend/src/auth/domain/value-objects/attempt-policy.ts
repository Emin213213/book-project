export type AttemptPolicy = Readonly<{
    maxAttempts: number;
    windowMs: number;
}>;