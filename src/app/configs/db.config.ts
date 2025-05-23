import dotenv from "dotenv";
dotenv.config();
import config from "config";
const { MongoClient } = require("mongodb");

export default class DBConfig {
	client: any;
	uri: string;
	/**
	 * Connection URI. Update <username>, <password>, and <your-cluster-url> to reflect your cluster.
	 * See https://docs.mongodb.com/ecosystem/drivers/node/ for more details
	 */

	constructor() {
		try {
			this.uri = config.get("connectionUri");
			this.client = new MongoClient(this.uri);
		} catch (error) {
			console.log(error);
		}
	}
}
