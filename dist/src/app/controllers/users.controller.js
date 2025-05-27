"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
const awilix_express_1 = require("awilix-express");
const base_controller_1 = __importDefault(require("./base.controller"));
const jwt_helper_1 = __importDefault(require("../helpers/jwt.helper"));
let UsersController = class UsersController extends base_controller_1.default {
    //verifyToken: any;
    constructor(usersService, appException) {
        super();
        this.usersService = usersService;
        this.appException = appException;
        this.JWTHelper = new jwt_helper_1.default();
    }
    getAllAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const type = req.query.type;
                const users = yield this.usersService.getAllAsync(type);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    student_login(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.usersService.validateStudentLogin().then((data) => {
                    res.status(200).send(data);
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
};
__decorate([
    (0, awilix_express_1.route)("/content/list")
    // @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
    ,
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getAllAsync", null);
__decorate([
    (0, awilix_express_1.route)("/student_login"),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "student_login", null);
UsersController = __decorate([
    (0, awilix_express_1.route)("/api/users")
], UsersController);
exports.default = UsersController;
