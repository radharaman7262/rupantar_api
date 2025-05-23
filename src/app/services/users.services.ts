import BaseService from "./base.service";
import JWTHelper from "../helpers/jwt.helper";

export default class UsersService extends BaseService {
  private usersRepository: any;
  JWTHelper: any;
  constructor(usersRepository) {
    super();
    this.usersRepository = usersRepository;
    this.JWTHelper = new JWTHelper();
  }

  async getAllAsync(type: string) {
    return await this.usersRepository.getContent(type);
  }

  // Validate all login data and make login
  async validateStudentLogin(): Promise<any> {
    const { accessToken, refreshToken } = await this.JWTHelper.generateToken({
      id: "1",
      name: "shajman",
    });
    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  }
}
