import mysql from "mysql2";
import dotenv from "dotenv";
dotenv.config();
import config from "config";
import App from "../app";


const db = mysql.createConnection({
    host : "202.66.175.32",
    user : "Vaibhav1",
    password : "vaibhav@123",
    database : "rupantar_staging",
});




export default db;