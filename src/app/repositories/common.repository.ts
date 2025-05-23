import BaseRepository from "./base.repository";
import sql from "mssql";
import ApplicationException from "../Exceptions/application.exception";

export default class CommonRepository<T> implements BaseRepository<T> {
  public _TableName: string;
  public _ViewName: string;
  public _ProcedureName: string;
  public _PrimaryKey: string;
  public db: any;
  public appException: any;

  constructor(database) {
    this.db = database;
    this.appException = new ApplicationException();
  }
  //#region GET RECORDS
  async getDataForDropdown(data: any): Promise<any> {
    var tableName = data.tableName;
    var columnName = data.columnName;
    var columns = data.columns.join(",");
    var condition = data.columnValues.join(",").replace('"').replace("'");

    var sqlQuery = `select ${columns} from ${tableName}`;
    try {
      if (columnName.trim() != "") {
        sqlQuery += ` where ${columnName} in (${condition}) and Status=dbo.fnEncrypt(1) order by  ${columnName} ASC`;
      }

      return this.db.connect().then(async (connection) => {
        const data = await connection.request().query(sqlQuery);

        return data.recordset;
      });
    } catch (error) {
      return error;
    }
  }

  async getAllRecords(model: T): Promise<T[]> {
    try {
      return this.db.connect().then(async (connection) => {
        return connection
          .request()
          .query(
            `select *,dbo.fnGetStatus(Status)CStatus from ${this._TableName} order by CreateDate desc`
          )
          .then((data) => {
            return data.recordset;
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async getColumnsFromTable(data: any): Promise<T[]> {
    var tableName = data.tableName;
    var columnNames = data.columnNames.join(",");

    try {
      return this.db.connect().then(async (connection) => {
        const data = await connection
          .request()
          .query(
            `select ${columnNames} from ${tableName} where Status=dbo.fnEncrypt(1)`
          );

        return data.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecords(data: any): Promise<T[]> {
    var tableName = data.tableName;
    var columnName = data.columnName;
    var columnValue = data.columnValue;

    if (Boolean(data.isString)) {
      columnValue = "'" + columnValue + "'";
    }

    try {
      return this.db.connect().then(async (connection) => {
        const data = await connection.request().query(
          `select * from ${tableName} where ${columnName} = ${columnValue} 
            and Status=dbo.fnEncrypt(1) order by Priority ASC, ISNULL(UpdateDate,CreateDate )  DESC`
          // `select * from ${tableName} where ${columnName} = ${columnValue}
          // and Status=dbo.fnEncrypt(1) order by CreateDate desc`
        );

        return data.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordById(id: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select *,dbo.fnGetStatus(Status)CStatus from ${this._TableName} where ${this._PrimaryKey} = ${id}`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByIdView(id: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select *,dbo.fnGetStatus(Status)CStatus from ${this._ViewName} where ${this._PrimaryKey} = ${id}`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  //#endregion

  //#region CREATE | UPDATE | DELETE | DEACTIVE | ACTIVE
  async createRecord(record: T): Promise<any> {
    const recordKeyArray = Object.keys(record);
    const recordDataArray = Object.values(record);
    const recordDataJSON = JSON.stringify(record);

    var query: string = "";
    recordKeyArray.forEach((value, index) => {
      query +=
        value.replace("_", "@") +
        "=" +
        (recordDataArray[index] ? "N'" + recordDataArray[index] + "'" : null) +
        ",";
    });

    query = query.substring(0, query.length - 1);
    var sqlQuery: string = `${this._ProcedureName} @ACTION='INSERT', ${query}`;

    console.log(sqlQuery);

    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(sqlQuery);

        // db output handling
        return this.appException.handleResultOutput(result);
      });
    } catch (error) {
      throw error;
    }
  }

  async updateRecord(id: string, record: T): Promise<boolean> {
    const recordKeyArray = Object.keys(record);
    const recordDataArray = Object.values(record);

    var query: string = "";

    recordKeyArray.forEach((value, index) => {
      query +=
        value.replace("_", "@") +
        "=" +
        (recordDataArray[index] ? "N'" + recordDataArray[index] + "'" : null) +
        ",";
    });

    query = query.substring(0, query.length - 1);
    var sqlQuery: string = `${this._ProcedureName} @ACTION='UPDATE', ${query}`;
    console.log(sqlQuery);

    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(sqlQuery);

        // return result.recordsets.length > 0 ? result.recordset[0].LastID : true;

        // db output handling
        return this.appException.handleResultOutput(result);
      });
    } catch (error) {
      throw error;
    }

    //return true;
  }

  async activate(id: string): Promise<boolean> {
    let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='ACTIVE'`;

    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(query);

        // db output handling
        return this.appException.handleResultOutput(result);
      });
    } catch (error) {
      throw error;
    }
  }

  async deactivate(id: string): Promise<boolean> {
    let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='DEACTIVE'`;
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(query);

        // return true;

        // db output handling
        return this.appException.handleResultOutput(result);
      });
    } catch (error) {
      throw error;
    }
  }

  async deleteRecordById(id: string): Promise<boolean> {
    let query = `spChangeStatus @TableName='${this._TableName}', @PrimaryColumnName='${this._PrimaryKey}', @PrimaryColumnID='${id}', @Status='DELETE'`;
    console.log(query);

    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(query);

        //return true;

        // db output handling
        return this.appException.handleResultOutput(result);
      });
    } catch (error) {
      throw error;
    }
  }

  //#endregion

  //#region GET RECORDS OTHER OPERATIONS
  async getRecordByUserID(userID: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(`select * from ${this._TableName} where UserID = ${userID}`);

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByUserIDView(userID: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(`select * from ${this._ViewName} where UserID = ${userID}`);

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getParentChildRecord(userID: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select UserName, UserID, UserTypeID, Password, UserPin from ${this._TableName} where (UserID = ${userID} or ParentUserID = ${userID})`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByUserName(userName: string): Promise<T> {
    try {
      console.log(
        `select UserName, UserID, UserTypeID from UserMaster where (UserName = '${userName}' or EmailID = '${userName}' or MobileNo = '${userName}')`
      );

      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select UserName, UserID, UserTypeID from UserMaster where (UserName = '${userName}' or EmailID = '${userName}' or MobileNo = '${userName}')`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByUserTypeID(userTypeID: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select * from UserTypeMaster where UserTypeID = ${userTypeID}`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByTable(tableName: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(`select * from ${tableName}`);

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getRecordByStudentID(studentID: string): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(
            `select * from ${this._TableName} where StudentID = ${studentID}`
          );

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }
  }

  async getTotalRecordsCount(): Promise<T> {
    try {
      return this.db.connect().then(async (connection) => {
        const result = await connection
          .request()
          .query(`select count(*) as total_rows from ${this._TableName}`);

        return result.recordset[0];
      });
    } catch (error) {
      throw error;
    }
  }

  async searchRecord(record: any, myProcedureName: string): Promise<boolean> {
    const recordKeyArray = Object.keys(record);
    const recordDataArray = Object.values(record);

    var query: string = "";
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
      return this.db.connect().then(async (connection) => {
        const result = await connection.request().query(sql_query);

        return result.recordset;
      });
    } catch (error) {
      throw error;
    }

    //return true;
  }

  //#endregion

  //#region GETTER | SETTER
  public get tableName() {
    return this._TableName;
  }

  public set tableName(__TableName) {
    this._TableName = __TableName;
  }

  public get viewName() {
    return this._ViewName;
  }

  public set viewName(__ViewName) {
    this._ViewName = __ViewName;
  }

  public get primaryKey() {
    return this._PrimaryKey;
  }

  public set primaryKey(__PrimaryKey) {
    this._PrimaryKey = __PrimaryKey;
  }

  public get procedureName() {
    return this._ProcedureName;
  }

  public set procedureName(__ProcedureName) {
    this._ProcedureName = __ProcedureName;
  }

  //#endregion
}
