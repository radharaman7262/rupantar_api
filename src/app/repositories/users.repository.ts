import { clearGlobalAppDefaultCred } from "firebase-admin/lib/app/credential-factory";
import UsersModel from "../models/users.model";
import CommonRepository from "./common.repository";
export default class UserRepository extends CommonRepository<UsersModel> {
  public db: any;
  constructor(database) {
    super(database);
    this.db = database;
  }

  async getContent(type: string, page: string): Promise<any> {
    try {
      let TodayWinStudentDetails=null;
      if(page === 'home' && (type === 'carousel' || type === 'initiative' || type === 'woa' || type === 'lar') )
        TodayWinStudentDetails = `select imageUrl,title,description,event,name from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
      else if(page === 'about' && (type === 'carousel' || type === 'roots' || type === 'mission' || type === 'five_bold_goals' || type === 'how_we_work' || type === 'woa'  ) )
        TodayWinStudentDetails = `select imageUrl,title,description,name,videoUrl from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
      else if(page === undefined && type === undefined)
        TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master `;
      else if(page === 'home' && type === undefined)
        TodayWinStudentDetails = `select imageUrl,title,description,event,name from content_master cm  where cm.page = '${page}' `;
      else if(page === 'about' && type === undefined)
        TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master cm  where cm.page = '${page}' `;

      else {
      throw new Error('No data found for the provided type/page.');
    }


      // console.log(type)
      // console.log(page)
      // console.log(TodayWinStudentDetails)
      
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(TodayWinStudentDetails)
          .then((TodayWinStudentDetailsResponse) => {
            return TodayWinStudentDetailsResponse[0];
          });
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
  
  async getReachContent(type: string): Promise<any> {
    try {
      const ReachDetails = `select title,description from content_master cm WHERE cm.types = '${type}' `;
      console.log(ReachDetails);
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ReachDetails)
          .then((ReachDetails) => {
            return ReachDetails[0];
          });
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
  async postContactForm(full_name: string, email: string, phone: string, message: string): Promise<any> {
    try {
      const ContactDetails = `INSERT INTO contact_master (full_name,email,phone,message) VALUES (?,?,?,?) `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
        .execute(ContactDetails,[full_name,email,phone,message])
        .then((ContactDetails) => {
            return ContactDetails
          });
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  
  //----------------------------------------------------------------------------------
  async postLoggedIn(username: string, password: string): Promise<any> {
    try {
      const loginDetails = `SELECT username, message FROM contact_master WHERE username = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(loginDetails,[username]).then((loginDetails) => {
          return loginDetails
        });
      });
    // const connection = await this.db.connectMysql();
    // return connection.execute(loginDetails, [username]);
    } catch (error) {
      throw error;
    }
  }
  //----------------------------------------------------------------------------------

  // async postLoggedIn(username: string): Promise<any> {
  // try {
  //   const query = `
  //     SELECT username, message
  //     FROM contact_master
  //     WHERE username = ?
  //   `;

  //   const connection = await this.db.connectMysql();
  //   const [rows]: any = await connection.execute(query, [username]);
  //   return rows;
  // } catch (error) {
  //   throw error;
  // }
// }

}
