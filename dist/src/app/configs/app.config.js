"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class AppConfig {
    constructor() {
        this.environment = process.env.NODE_ENV;
        this.port = process.env.PORT || 3001;
        this.access_token_private_key = process.env.ACCESS_TOKEN_PRIVATE_KEY;
        this.access_token_public_key = process.env.ACCESS_TOKEN_PUBLIC_KEY;
        this.refresh_token_private_key = process.env.REFRESH_TOKEN_PRIVATE_KEY;
        this.refresh_token_public_key = process.env.REFRESH_TOKEN_PUBLIC_KEY;
        this.max_retry_api = process.env.MAX_RETRY_API;
        this.max_retry_time_limit = process.env.MAX_RETRY_TIME_LIMIT;
        this.max_retry_limit_message = process.env.MAX_RETRY_LIMIT_MESSAGE;
        this.accessTokenTtl = process.env.ACCESS_TOKEN_TTL;
        this.refreshTokenTtl = process.env.REFRESH_TOKEN_TTL;
    }
}
exports.default = AppConfig;
