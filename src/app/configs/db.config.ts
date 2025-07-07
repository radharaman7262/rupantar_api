import 'dotenv/config'; 

export default class DBConfig {
  config: any;
  configMysql: any;
  configStagingMysql: any;
  configLMS: any;

  constructor() {
    try {
      // Staging server Mysql Database of Auroscholar
      this.configStagingMysql = {
        host: process.env.TYPEORM_DB_HOST,
        port: process.env.TYPEORM_DB_PORT,
        user: process.env.TYPEORM_DB_USERNAME,
        password: process.env.TYPEORM_DB_PASSWORD,
        database: process.env.TYPEORM_DB_DATABASE,
      };
    } catch (error) {
      console.log(error);
    }
  }
}
