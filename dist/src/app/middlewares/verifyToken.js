"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jwt_helper_1 = __importDefault(require("../helpers/jwt.helper"));
class VerifyTokenMiddleware {
    constructor() {
        this.verifyToken = (req, res, next) => {
            const token = req.token;
            if (!token)
                return res.sendStatus(403);
            try {
                return this.JWTHelper.verifyAccessToken(token).then((data) => {
                    if (data.error)
                        return res.sendStatus(403);
                    if (!data.error) {
                        const user = {
                            id: data.userData.id,
                            name: data.userData.name,
                            email: data.userData.email,
                        };
                        req.user = user;
                        return next();
                    }
                });
            }
            catch (err) {
                return res.status(403).send("Invalid Token");
            }
        };
        this.JWTHelper = new jwt_helper_1.default();
    }
}
exports.default = VerifyTokenMiddleware;
