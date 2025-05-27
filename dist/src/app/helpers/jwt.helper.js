"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class JWTHelper {
    constructor() {
        this.generateToken = (userdata) => __awaiter(this, void 0, void 0, function* () {
            // Create a user token
            const accessToken = jsonwebtoken_1.default.sign(userdata, process.env.ACCESS_TOKEN_PRIVATE_KEY, {
                expiresIn: process.env.ACCESS_TOKEN_TTL,
            });
            const refreshToken = jsonwebtoken_1.default.sign(userdata, process.env.REFRESH_TOKEN_PRIVATE_KEY, {
                expiresIn: process.env.REFRESH_TOKEN_TTL,
            });
            return Promise.resolve({
                accessToken: accessToken,
                refreshToken: refreshToken,
            });
        });
        this.generateAccessToken = (userdata) => __awaiter(this, void 0, void 0, function* () {
            // Create a user token
            const accessToken = jsonwebtoken_1.default.sign(userdata, process.env.ACCESS_TOKEN_PRIVATE_KEY, {
                expiresIn: process.env.ACCESS_TOKEN_TTL,
            });
            return Promise.resolve({
                accessToken: accessToken,
            });
        });
        this.verifyAccessToken = (accessToken) => __awaiter(this, void 0, void 0, function* () {
            return yield jsonwebtoken_1.default.verify(accessToken, process.env.ACCESS_TOKEN_PRIVATE_KEY, (err, userData) => {
                if (err)
                    return { error: true, message: "Invalid access token" };
                return {
                    userData,
                    error: false,
                    message: "Valid access token",
                };
            });
        });
        this.verifyRefreshToken = (refreshToken) => __awaiter(this, void 0, void 0, function* () {
            return yield jsonwebtoken_1.default.verify(refreshToken, process.env.REFRESH_TOKEN_PRIVATE_KEY, (err, userData) => {
                if (err)
                    return { error: true, message: "Invalid refresh token" };
                return {
                    userData,
                    error: false,
                    message: "Valid refresh token",
                };
            });
        });
    }
}
exports.default = JWTHelper;
