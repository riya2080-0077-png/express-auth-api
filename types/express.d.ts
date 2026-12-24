declare global {
    namespace Express {
        interface Request {
            userId?: string; //express ma default request ma user vani property hunna so type use gareko
        }
    }
}

export {};
