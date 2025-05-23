import { BaseModel } from "./base.model";

export default class UserModel extends BaseModel {
	private real_user_id: number = null;
	private username: string = null;
	private project_id: string = null;

	constructor() {
		// Inherit super constructor
		super();
	}

	public get _real_user_id() {
		return this.real_user_id;
	}
	public set _real_user_id(__real_user_id: number) {
		this.real_user_id = __real_user_id;
	}

	public get _username() {
		return this.username;
	}
	public set _username(__username: string) {
		this.username = __username;
	}

	public get _project_id() {
		return this.project_id;
	}
	public set _project_id(__project_id: string) {
		this.project_id = __project_id;
	}
}
