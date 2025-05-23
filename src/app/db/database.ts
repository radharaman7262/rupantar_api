import sql from "mssql";
import mysql from "mysql2/promise";
export default class Database {
  pool: any;
  dbConfig: any;
  poolMysql: any;

  constructor(dbConfig) {
    this.dbConfig = dbConfig;
  }

  connectMysql = async (): Promise<any> => {
    try {
      this.poolMysql = await mysql.createConnection(
        this.dbConfig.configStagingMysql
      );
      return this.poolMysql;
    } catch (error) {
      throw error;
    }
  };

  close = async function (): Promise<any> {
    await this.pool.close();
  };
}
