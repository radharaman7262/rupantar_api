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
      else if(page === undefined && type === undefined)
        TodayWinStudentDetails = `select imageUrl,title,description,event,name from content_master `;
      else if(page === 'home' && type === undefined)
        TodayWinStudentDetails = `select imageUrl,title,description,event,name from content_master cm  where cm.page = '${page}' `;
      // else if(page === undefined && (type === 'carousel' || type === 'initiative' || type === 'woa' || type === 'lar') )
      //   throw new Error('No data found for the provided type/page.');

        // TodayWinStudentDetails = `select imageUrl,title,description,event from content_master cm  where cm.page = '${page}' `;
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
}
