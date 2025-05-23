import { asClass, InjectionMode, createContainer } from "awilix";

import App from "./app";
import AppConfig from "./configs/app.config";
import DBConfig from "./configs/db.config";
import Database from "./db/database";
import ApplicationException from "./Exceptions/application.exception";

// Models
import UserModel from "./models/user.model";

// Repositories
import UserRepository from "./repositories/user.repository";

// Services
import UserService from "./services/user.services";

// Helpers
import CommonHelper from "./helpers/common.helper";

export default class Injector {
  instance: any;
  constructor() {
    this.instance = this._createContainer();
  }

  run(callback) {
    const app = this.instance.resolve("app");
    app.start(this.instance, callback);
  }

  _createContainer() {
    const container = createContainer({
      injectionMode: InjectionMode.CLASSIC,
    });

    container.register({
      app: asClass(App).singleton(),

      // Application Configuration
      appConfig: asClass(AppConfig).singleton(),

      // Common Helper
      commonHelper: asClass(CommonHelper).singleton(),

      // Database Configuration
      dbConfig: asClass(DBConfig).singleton(),

      // Database Object
      database: asClass(Database).singleton(),

      // Application Exception
      appException: asClass(ApplicationException).singleton(),

      // Repositories
      userRepository: asClass(UserRepository).singleton(),

      // Services
      userService: asClass(UserService).singleton(),

      // Models
      userModel: asClass(UserModel).singleton(),
    });

    return container;
  }
}
