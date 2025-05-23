export abstract class BaseModel {
	protected _id: number = 1;
	// protected updatedBy: number = null;
	// protected created_at: Date = new Date();
	// protected updated_at: Date = new Date();
	// protected status: number = 1;

	constructor() {}

	public get id() {
		return this._id;
	}
	public set id(__id: number) {
		this._id = __id;
	}
}
