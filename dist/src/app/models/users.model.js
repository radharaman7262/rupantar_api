"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const base_model_1 = require("./base.model");
class UsersModel extends base_model_1.BaseModel {
    constructor() {
        // Inherit super constructor
        super();
        this._userID = null;
        this._userName = "";
        this._password = "";
        this._name = "";
        this._mobileNo = "";
        this._emailID = "";
        this._userTypeID = "";
        this._userPin = 0;
        this._loginFlag = 1;
        this._otpFlag = 1;
        this._passwordExpIndays = 0;
        this._userExpIndays = 0;
        this._isProfileLocked = 0;
        this._parentUserID = "";
        this._preferredLanguageID = "";
        this._lastLogin = "";
        this._wrongPasswordAttempt = 0;
        this._lastLoginSource = "";
        this._profilePicUrl = "";
        this._description = "";
    }
    get userID() {
        return this._userID;
    }
    set userID(__userID) {
        this._userID = __userID;
    }
    get userName() {
        return this._userName;
    }
    set userName(__userName) {
        this._userName = __userName;
    }
    get password() {
        return this._password;
    }
    set password(__password) {
        this._password = __password;
    }
    get name() {
        return this._name;
    }
    set name(__name) {
        this._name = __name;
    }
    get mobileNo() {
        return this._mobileNo;
    }
    set mobileNo(__mobileNo) {
        this._mobileNo = __mobileNo;
    }
    get emailID() {
        return this._emailID;
    }
    set emailID(__emailID) {
        this._emailID = __emailID;
    }
    get userTypeID() {
        return this._userTypeID;
    }
    set userTypeID(__userTypeID) {
        this._userTypeID = __userTypeID;
    }
    get userPin() {
        return this._userPin;
    }
    set userPin(__userPin) {
        this._userPin = __userPin;
    }
    get loginFlag() {
        return this._loginFlag;
    }
    set loginFlag(__loginFlag) {
        this._loginFlag = __loginFlag;
    }
    get otpFlag() {
        return this._otpFlag;
    }
    set otpFlag(__otpFlag) {
        this._otpFlag = __otpFlag;
    }
    get passwordExpIndays() {
        return this._passwordExpIndays;
    }
    set passwordExpIndays(__passwordExpIndays) {
        this._passwordExpIndays = __passwordExpIndays;
    }
    get userExpIndays() {
        return this._userExpIndays;
    }
    set userExpIndays(__userExpIndays) {
        this._userExpIndays = __userExpIndays;
    }
    get isProfileLocked() {
        return this._isProfileLocked;
    }
    set isProfileLocked(__isProfileLocked) {
        this._isProfileLocked = __isProfileLocked;
    }
    get parentUserID() {
        return this._parentUserID;
    }
    set parentUserID(__parentUserID) {
        this._parentUserID = __parentUserID;
    }
    get preferredLanguageID() {
        return this._preferredLanguageID;
    }
    set preferredLanguageID(__preferredLanguageID) {
        this._preferredLanguageID = __preferredLanguageID;
    }
    get lastLogin() {
        return this._lastLogin;
    }
    set lastLogin(__lastLogin) {
        this._lastLogin = __lastLogin;
    }
    get wrongPasswordAttempt() {
        return this._wrongPasswordAttempt;
    }
    set wrongPasswordAttempt(__wrongPasswordAttempt) {
        this._wrongPasswordAttempt = __wrongPasswordAttempt;
    }
    get lastLoginSource() {
        return this._lastLoginSource;
    }
    set lastLoginSource(__lastLoginSource) {
        this._lastLoginSource = __lastLoginSource;
    }
    get profilePicUrl() {
        return this._profilePicUrl;
    }
    set profilePicUrl(__profilePicUrl) {
        this._profilePicUrl = __profilePicUrl;
    }
    get description() {
        return this._description;
    }
    set description(__description) {
        this._description = __description;
    }
}
exports.default = UsersModel;
