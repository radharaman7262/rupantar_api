import CommonRepository from "./common.repository";
import UserModel from "../models/user.model";

//--------------------------------------------------------------
import db from "../db/mysql";
import { CLIENT_RENEG_LIMIT } from "tls";

export function getUsers():any {
 	db.query("SELECT fullName FROM usermaster WHERE roleId > 9", (err, results) => {
	// if(err)
	    // console.log(err);
	
	console.log(results)
	return results;
})
}

// db.query('SELECT COUNT(*) FROM usermaster WHERE roleId > 9', (err, results) => {
//     if (err) throw err;
//     console.log(results);

//     db.end(); 
// });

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
