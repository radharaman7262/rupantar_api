import CommonRepository from "./common.repository";
import UserModel from "../models/user.model";

export default class UserRepository extends CommonRepository<UserModel> {
	public db: any;

	constructor(database) {
		super(database);
		this.db = database;
	}

	public get tableName() {
		return this._TableName;
	}
	public set tableName(__TableName) {
		this._TableName = __TableName;
	}

	async isExists(data: any) {
		try {
			return this.connect
				.then(async (con: any) => {
					return await con.collection(this.tableName).find(data).toArray();
				})
				.catch(console.error);
		} catch (error) {
			throw error;
		}
	}
}
