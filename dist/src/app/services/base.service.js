"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class BaseService {
    constructor() { }
    // common function to conver buffer keys into hash
    __convert_hash(key) {
        let hashKey;
        if (key != null) {
            hashKey = "0x" + Buffer.from(key).toString("hex").toUpperCase();
        }
        else {
            hashKey = null;
        }
        return hashKey;
    }
    getFirstError(validationErrors) {
        var errors = Object.values(validationErrors)[0];
        errors = Object.values(errors)[0];
        return {
            count: validationErrors.length,
            message: errors[0],
        };
    }
}
exports.default = BaseService;
