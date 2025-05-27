"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const awilix_1 = require("awilix");
const app_1 = __importDefault(require("./app"));
const app_config_1 = __importDefault(require("./configs/app.config"));
const db_config_1 = __importDefault(require("./configs/db.config"));
const database_1 = __importDefault(require("./db/database"));
const application_exception_1 = __importDefault(require("./Exceptions/application.exception"));
const users_services_1 = __importDefault(require("./services/users.services"));
const users_repository_1 = __importDefault(require("./repositories/users.repository"));
const users_model_1 = __importDefault(require("./models/users.model"));
class Injector {
    constructor() {
        this.instance = this._createContainer();
    }
    run(callback) {
        const app = this.instance.resolve("app");
        app.start(this.instance, callback);
    }
    _createContainer() {
        const container = (0, awilix_1.createContainer)({ injectionMode: awilix_1.InjectionMode.CLASSIC });
        container.register({
            app: (0, awilix_1.asClass)(app_1.default).singleton(),
            // Application Configuration
            appConfig: (0, awilix_1.asClass)(app_config_1.default).singleton(),
            // Database Configuration
            dbConfig: (0, awilix_1.asClass)(db_config_1.default).singleton(),
            // Database Object
            database: (0, awilix_1.asClass)(database_1.default).singleton(),
            // Application Exception
            appException: (0, awilix_1.asClass)(application_exception_1.default).singleton(),
            // Repositories
            usersRepository: (0, awilix_1.asClass)(users_repository_1.default).singleton(),
            // Services
            usersService: (0, awilix_1.asClass)(users_services_1.default).singleton(),
            // Models
            usersModel: (0, awilix_1.asClass)(users_model_1.default).singleton(),
        });
        return container;
    }
}
exports.default = Injector;
