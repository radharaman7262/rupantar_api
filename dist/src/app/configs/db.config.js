"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class DBConfig {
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
        }
        catch (error) {
            console.log(error);
        }
    }
}
exports.default = DBConfig;
