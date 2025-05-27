"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const application_exception_1 = __importDefault(require("../Exceptions/application.exception"));
class CommonRepository {
    constructor(database) {
        this.db = database;
        this.appException = new application_exception_1.default();
    }
    //#region GET RECORDS
    getDataForDropdown(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var tableName = data.tableName;
            var columnName = data.columnName;
            var columns = data.columns.join(",");
            var condition = data.columnValues.join(",").replace('"').replace("'");
            var sqlQuery = `select ${columns} from ${tableName}`;
            try {
                if (columnName.trim() != "") {
                    sqlQuery += ` where ${columnName} in (${condition}) and Status=dbo.fnEncrypt(1) order by  ${columnName} ASC`;
                }
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const data = yield connection.request().query(sqlQuery);
                    return data.recordset;
                }));
            }
            catch (error) {
                return error;
            }
        });
    }
    getAllRecords(model) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .request()
                        .query(`select *,dbo.fnGetStatus(Status)CStatus from ${this._TableName} order by CreateDate desc`)
                        .then((data) => {
                        return data.recordset;
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getColumnsFromTable(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var tableName = data.tableName;
            var columnNames = data.columnNames.join(",");
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const data = yield connection
                        .request()
                        .query(`select ${columnNames} from ${tableName} where Status=dbo.fnEncrypt(1)`);
                    return data.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecords(data) {
        return __awaiter(this, void 0, void 0, function* () {
            var tableName = data.tableName;
            var columnName = data.columnName;
            var columnValue = data.columnValue;
            if (Boolean(data.isString)) {
                columnValue = "'" + columnValue + "'";
            }
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const data = yield connection.request().query(`select * from ${tableName} where ${columnName} = ${columnValue} 
            and Status=dbo.fnEncrypt(1) order by Priority ASC, ISNULL(UpdateDate,CreateDate )  DESC`
                    // `select * from ${tableName} where ${columnName} = ${columnValue}
                    // and Status=dbo.fnEncrypt(1) order by CreateDate desc`
                    );
                    return data.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select *,dbo.fnGetStatus(Status)CStatus from ${this._TableName} where ${this._PrimaryKey} = ${id}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByIdView(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select *,dbo.fnGetStatus(Status)CStatus from ${this._ViewName} where ${this._PrimaryKey} = ${id}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    //#endregion
    //#region CREATE | UPDATE | DELETE | DEACTIVE | ACTIVE
    createRecord(record) {
        return __awaiter(this, void 0, void 0, function* () {
            const recordKeyArray = Object.keys(record);
            const recordDataArray = Object.values(record);
            const recordDataJSON = JSON.stringify(record);
            var query = "";
            recordKeyArray.forEach((value, index) => {
                query +=
                    value.replace("_", "@") +
                        "=" +
                        (recordDataArray[index] ? "N'" + recordDataArray[index] + "'" : null) +
                        ",";
            });
            query = query.substring(0, query.length - 1);
            var sqlQuery = `${this._ProcedureName} @ACTION='INSERT', ${query}`;
            console.log(sqlQuery);
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(sqlQuery);
                    // db output handling
                    return this.appException.handleResultOutput(result);
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    updateRecord(id, record) {
        return __awaiter(this, void 0, void 0, function* () {
            const recordKeyArray = Object.keys(record);
            const recordDataArray = Object.values(record);
            var query = "";
            recordKeyArray.forEach((value, index) => {
                query +=
                    value.replace("_", "@") +
                        "=" +
                        (recordDataArray[index] ? "N'" + recordDataArray[index] + "'" : null) +
                        ",";
            });
            query = query.substring(0, query.length - 1);
            var sqlQuery = `${this._ProcedureName} @ACTION='UPDATE', ${query}`;
            console.log(sqlQuery);
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(sqlQuery);
                    // return result.recordsets.length > 0 ? result.recordset[0].LastID : true;
                    // db output handling
                    return this.appException.handleResultOutput(result);
                }));
            }
            catch (error) {
                throw error;
            }
            //return true;
        });
    }
    activate(id) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='ACTIVE'`;
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(query);
                    // db output handling
                    return this.appException.handleResultOutput(result);
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    deactivate(id) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='DEACTIVE'`;
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(query);
                    // return true;
                    // db output handling
                    return this.appException.handleResultOutput(result);
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    deleteRecordById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='DELETE'`;
            console.log(query);
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(query);
                    //return true;
                    // db output handling
                    return this.appException.handleResultOutput(result);
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    //#endregion
    //#region GET RECORDS OTHER OPERATIONS
    getRecordByUserID(userID) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select * from ${this._TableName} where UserID = ${userID}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByUserIDView(userID) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select * from ${this._ViewName} where UserID = ${userID}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getParentChildRecord(userID) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select UserName, UserID, UserTypeID, Password, UserPin from ${this._TableName} where (UserID = ${userID} or ParentUserID = ${userID})`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByUserName(userName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                console.log(`select UserName, UserID, UserTypeID from UserMaster where (UserName = '${userName}' or EmailID = '${userName}' or MobileNo = '${userName}')`);
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select UserName, UserID, UserTypeID from UserMaster where (UserName = '${userName}' or EmailID = '${userName}' or MobileNo = '${userName}')`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByUserTypeID(userTypeID) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select * from UserTypeMaster where UserTypeID = ${userTypeID}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByTable(tableName) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select * from ${tableName}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getRecordByStudentID(studentID) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select * from ${this._TableName} where StudentID = ${studentID}`);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getTotalRecordsCount() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection
                        .request()
                        .query(`select count(*) as total_rows from ${this._TableName}`);
                    return result.recordset[0];
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    searchRecord(record, myProcedureName) {
        return __awaiter(this, void 0, void 0, function* () {
            const recordKeyArray = Object.keys(record);
            const recordDataArray = Object.values(record);
            var query = "";
            recordKeyArray.forEach((value, index) => {
                query +=
                    value.replace("_", "@") +
                        "=" +
                        (recordDataArray[index] ? "N'" + recordDataArray[index] + "'" : null) +
                        ",";
            });
            query = query.substring(0, query.length - 1);
            var sql_query = `${myProcedureName}  ${query}`;
            console.log(sql_query);
            try {
                return this.db.connect().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const result = yield connection.request().query(sql_query);
                    return result.recordset;
                }));
            }
            catch (error) {
                throw error;
            }
            //return true;
        });
    }
    //#endregion
    //#region GETTER | SETTER
    get tableName() {
        return this._TableName;
    }
    set tableName(__TableName) {
        this._TableName = __TableName;
    }
    get viewName() {
        return this._ViewName;
    }
    set viewName(__ViewName) {
        this._ViewName = __ViewName;
    }
    get primaryKey() {
        return this._PrimaryKey;
    }
    set primaryKey(__PrimaryKey) {
        this._PrimaryKey = __PrimaryKey;
    }
    get procedureName() {
        return this._ProcedureName;
    }
    set procedureName(__ProcedureName) {
        this._ProcedureName = __ProcedureName;
    }
}
exports.default = CommonRepository;
