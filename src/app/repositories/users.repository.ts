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
      const TodayWinStudentDetails = `select imageUrl,title,description,event from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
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
}
