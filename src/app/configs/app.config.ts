import dotenv from "dotenv";
dotenv.config();
import config from "config";

export default class AppConfig {
	port: any;
	host: string;
	access_token_private_key: string;
	access_token_public_key: string;
	refresh_token_private_key: string;
	refresh_token_public_key: string;
	max_retry_api: any;
	max_retry_time_limit: any;
	max_retry_limit_message: string;
	accessTokenTtl: string;
	refreshTokenTtl: string;
	applicationTitle: string;
	applicationVersion: string;
	description: string;
	developer: string;
	connectionUri: string;
	database: string;

	constructor() {
		this.applicationTitle = config.get("applicationTitle");
		this.applicationVersion = config.get("applicationVersion");
		this.description = config.get("applicationDescription");
		this.developer = config.get("developer");
		this.port = config.get("port");
		this.host = config.get("host");
		this.access_token_private_key = config.get("accessTokenPrivateKey");
		this.access_token_public_key = config.get("accessTokenPublicKey");
		this.refresh_token_private_key = config.get("refreshTokenPrivateKey");
		this.refresh_token_public_key = config.get("refreshTokenPublicKey");
		this.max_retry_api = config.get("maxRetryApi");
		this.max_retry_time_limit = config.get("maxRetryTimeLimit");
		this.max_retry_limit_message = config.get("maxRetryLimitMessage");
		this.accessTokenTtl = config.get("accessTokenTTL");
		this.refreshTokenTtl = config.get("refreshTokenTTL");
		this.connectionUri = config.get("connectionUri");
		this.database = config.get("database");
	}
}
