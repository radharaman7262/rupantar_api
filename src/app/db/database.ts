import dotenv from "dotenv";
dotenv.config();
import config from "config";

export default class Database {
	pool: any;
	dbConfig: any;
	databaseName: string;

	constructor(dbConfig) {
		this.dbConfig = dbConfig;
		this.databaseName = config.get("database");
	}

	connect = async (): Promise<any> => {
		try {
			let dbConnection = await this.dbConfig.client.connect();
			let database = dbConnection.db(this.databaseName);
			return database;
		} catch (error) {
			throw error;
		}
	};

	close = async function (): Promise<any> {
		await this.dbConfig.client.close();
	};
}
