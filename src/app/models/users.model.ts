import { BaseModel } from "./base.model";

export default class UsersModel extends BaseModel {
  private _userID: string = null;
  private _userName: string = "";
  private _password: string = "";
  private _name: string = "";
  private _mobileNo: string = "";
  private _emailID: string = "";
  private _userTypeID: string = "";
  private _userPin: number = 0;
  private _loginFlag: number = 1;
  private _otpFlag: number = 1;
  private _passwordExpIndays: number = 0;
  private _userExpIndays: number = 0;
  private _isProfileLocked: number = 0;
  private _parentUserID: string = "";
  private _preferredLanguageID: string = "";
  private _lastLogin: string = "";
  private _wrongPasswordAttempt: number = 0;
  private _lastLoginSource: string = "";
  private _profilePicUrl: string = "";
  private _description: string = "";

  constructor() {
    // Inherit super constructor
    super();
  }

  public get userID() {
    return this._userID;
  }
  public set userID(__userID: string) {
    this._userID = __userID;
  }
  public get userName() {
    return this._userName;
  }
  public set userName(__userName: string) {
    this._userName = __userName;
  }
  public get password() {
    return this._password;
  }
  public set password(__password: string) {
    this._password = __password;
  }
  public get name() {
    return this._name;
  }
  public set name(__name: string) {
    this._name = __name;
  }
  public get mobileNo() {
    return this._mobileNo;
  }
  public set mobileNo(__mobileNo: string) {
    this._mobileNo = __mobileNo;
  }
  public get emailID() {
    return this._emailID;
  }
  public set emailID(__emailID: string) {
    this._emailID = __emailID;
  }
  public get userTypeID() {
    return this._userTypeID;
  }
  public set userTypeID(__userTypeID: string) {
    this._userTypeID = __userTypeID;
  }
  public get userPin() {
    return this._userPin;
  }
  public set userPin(__userPin: number) {
    this._userPin = __userPin;
  }
  public get loginFlag() {
    return this._loginFlag;
  }
  public set loginFlag(__loginFlag: number) {
    this._loginFlag = __loginFlag;
  }
  public get otpFlag() {
    return this._otpFlag;
  }
  public set otpFlag(__otpFlag: number) {
    this._otpFlag = __otpFlag;
  }
  public get passwordExpIndays() {
    return this._passwordExpIndays;
  }
  public set passwordExpIndays(__passwordExpIndays: number) {
    this._passwordExpIndays = __passwordExpIndays;
  }
  public get userExpIndays() {
    return this._userExpIndays;
  }
  public set userExpIndays(__userExpIndays: number) {
    this._userExpIndays = __userExpIndays;
  }
  public get isProfileLocked() {
    return this._isProfileLocked;
  }
  public set isProfileLocked(__isProfileLocked: number) {
    this._isProfileLocked = __isProfileLocked;
  }
  public get parentUserID() {
    return this._parentUserID;
  }
  public set parentUserID(__parentUserID: string) {
    this._parentUserID = __parentUserID;
  }
  public get preferredLanguageID() {
    return this._preferredLanguageID;
  }
  public set preferredLanguageID(__preferredLanguageID: string) {
    this._preferredLanguageID = __preferredLanguageID;
  }
  public get lastLogin() {
    return this._lastLogin;
  }
  public set lastLogin(__lastLogin: string) {
    this._lastLogin = __lastLogin;
  }
  public get wrongPasswordAttempt() {
    return this._wrongPasswordAttempt;
  }
  public set wrongPasswordAttempt(__wrongPasswordAttempt: number) {
    this._wrongPasswordAttempt = __wrongPasswordAttempt;
  }
  public get lastLoginSource() {
    return this._lastLoginSource;
  }
  public set lastLoginSource(__lastLoginSource: string) {
    this._lastLoginSource = __lastLoginSource;
  }
  public get profilePicUrl() {
    return this._profilePicUrl;
  }
  public set profilePicUrl(__profilePicUrl: string) {
    this._profilePicUrl = __profilePicUrl;
  }
  public get description() {
    return this._description;
  }
  public set description(__description: string) {
    this._description = __description;
  }
}
