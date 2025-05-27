import BaseService from "./base.service";
import JWTHelper from "../helpers/jwt.helper";
import { error } from "console";

export default class UsersService extends BaseService {
  private usersRepository: any;
  JWTHelper: any;
  constructor(usersRepository) {
    super();
    this.usersRepository = usersRepository;
    this.JWTHelper = new JWTHelper();
  }

  async getAllAsync(type: string, page: string) {
    try{
      // return await this.usersRepository.getContent(type);
      const a = await this.usersRepository.getContent(type,page);
      
      // const imageURL = process.env.IMAGE_URL + a.imageUrl;
      // a.imageUrl = imageURL;
      const imageURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        item.imageUrl = imageURL + item.imageUrl;
      }
      return a;
      // return [a];
    }
    catch{
      throw error;
    }
  }
  async getReachAsync(type: string) {
    // return await this.usersRepository.getContent(type);
    const a = await this.usersRepository.getReachContent(type);

    // const imageURL = process.env.IMAGE_URL + a[0].imageUrl;
    // a[0].imageUrl = imageURL;
    return a;
    // return [a];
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
