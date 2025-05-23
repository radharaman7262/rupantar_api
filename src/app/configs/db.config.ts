export default class DBConfig {
  config: any;
  configMysql: any;
  configStagingMysql: any;
  configLMS: any;

  constructor() {
    try {
      // Staging server Mysql Database of Auroscholar
      this.configStagingMysql = {
        host: "202.66.175.32",
        port: "3306",
        user: "Vaibhav1",
        password: "vaibhav@123",
        database: "rupantar_staging",
      };
    } catch (error) {
      console.log(error);
    }
  }
}
