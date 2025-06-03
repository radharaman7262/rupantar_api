import BaseService from "./base.service";
import JWTHelper from "../helpers/jwt.helper";
import bcrypt from "bcrypt";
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
    const a = await this.usersRepository.getReachContent(type);

    return a;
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
      throw new Error('All fields are mandatory')
    }
    
      return await this.usersRepository.postContactForm(full_name, email, phone, message);

  }


  //----------------------------------------------------------------------------------  
  async postLoginAsync(username: string, password: string) {    
    
    if(!username || !password){
      throw new Error('Username and password are required.')
    }

    // bcrypt.genSalt(10, function(err, salt){
    //   bcrypt.hash(password, salt, function(err, hash){
    //     console.log(hash);
    //   })
    // })       
    
    const admin = await this.usersRepository.postLoggedIn(username, password);
    
    const rows = admin[0];
    if (!rows || rows.length === 0) {
      throw new Error("User not found");
    }

    const hashedPassword = String(rows[0].message)

    const isMatch = await bcrypt.compare(password,hashedPassword);
    
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }
    else{
      return admin;
    }
  }
    //----------------------------------------------------------------------------------  
    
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
