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

  async postContactAsync(first_name: string, last_name: string, email: string, phone: string, message: string) {
    
    const full_name = `${first_name} ${last_name}`;

    const phone_regex = /^[6-9]\d{9}$/;
    if(!phone_regex.test(phone)){
      throw new Error("Invalid phone number format.")
    }

    const email_regex = /^[a-z][a-zA-Z0-9._]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,}$/;
    if(!email_regex.test(email)){
      throw new Error("Invalid email format.")
    }


    if(!first_name || !last_name || !email || !phone || !message)
    { 
      console.error('All fields are mandatory') 
      throw new Error('All fields are mandatory')
    }
    
    // else
      return await this.usersRepository.postContactForm(full_name, email, phone, message);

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
