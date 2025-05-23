import { clearGlobalAppDefaultCred } from "firebase-admin/lib/app/credential-factory";
import UsersModel from "../models/users.model";
import CommonRepository from "./common.repository";
export default class UserRepository extends CommonRepository<UsersModel> {
  public db: any;
  constructor(database) {
    super(database);
    this.db = database;
  }

  async getContent(type: string): Promise<any> {
    try {
      const TodayWinStudentDetails = `select * from content_master cm  where cm.types = '${type}'`;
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
}
