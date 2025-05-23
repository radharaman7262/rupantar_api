import BaseService from "./base.service";
import JWTHelper from "../helpers/jwt.helper";

export default class UserService extends BaseService {
	response: any;
	userRepository: any;
	userModel: any;
	JWTHelper: any;

	constructor(userRepository, userModel) {
		super();
		this.userRepository = userRepository;
		this.userModel = userModel;
		this.JWTHelper = new JWTHelper();

		this.userRepository.tableName = "users";
	}

	async getAllAsync() {
		return await this.userRepository.getAllRecords();
	}

	async isExists(data: any) {
		return await this.userRepository.isExists(data);
	}

	async existsOrCreate(data: any) {
		return this.isExists(data).then(async (response: any) => {
			if (response.length <= 0) {
				let user = await this.create(data);
				console.log(user);
				return user.insertedId;
			} else {
				return response[0]._id;
			}
		});
	}

	async create(data: any) {
		try {
			return this.userRepository
				.getMaxID(this.userRepository.tableName)
				.then(async (response) => {
					this.userModel.id =
						response.length > 0 ? parseInt(response[0]._id) + 1 : 1;
					this.userModel._username = data.username;
					this.userModel._project_id = data.project_id;
					this.userModel._real_user_id = data.user_id;
					return await this.userRepository.create(this.userModel);
				});
		} catch (error) {
			console.log(error);
		}
	}
}
