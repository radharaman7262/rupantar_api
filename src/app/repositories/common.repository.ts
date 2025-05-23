import BaseRepository from "./base.repository";
import ApplicationException from "../Exceptions/application.exception";

export default class CommonRepository<T> implements BaseRepository<T> {
	public _TableName: string;
	public connect: any;
	private database: any;
	public appException: any;

	constructor(database) {
		this.database = database;
		this.connect = this.database.connect();
		this.appException = new ApplicationException();
	}

	//#region GETTER | SETTER
	public get tableName() {
		return this._TableName;
	}

	public set tableName(__TableName) {
		this._TableName = __TableName;
	}

	async getAllRecords(model: T): Promise<T[]> {
		try {
			return this.connect
				.then(async (con) => {
					let collection = con.collection(this._TableName);
					let response = await collection.find({}).toArray();
					return response;
				})
				.catch(console.error);
		} catch (error) {
			throw error;
		}
	}

	async create(model: T): Promise<boolean> {
		try {
			return this.connect
				.then(async (con: any) => {
					let collection = con.collection(this._TableName);
					let user = await collection
						.find()
						.sort({ _id: -1 })
						.limit(1)
						.toArray();
					return await collection.insertOne(model);
				})
				.catch(console.error);
		} catch (error) {
			throw error;
		}
	}

	async getMaxID(tablename): Promise<T[]> {
		try {
			return this.connect
				.then(async (con: any) => {
					return await con
						.collection(tablename)
						.find()
						.sort({ _id: -1 })
						.limit(1)
						.toArray();
				})
				.catch(console.error);
			// .finally(() => this.database.close());
		} catch (error) {
			throw error;
		}
	}

	async isUsernameExists(username): Promise<T[]> {
		try {
			return this.connect
				.then(async (con: any) => {
					return await con
						.collection("users")
						.find({ username: username })
						.toArray();
				})
				.catch(console.error);
			// .finally(() => this.database.close());
		} catch (error) {
			throw error;
		}
	}
}
