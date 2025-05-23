import { asClass, InjectionMode, createContainer } from "awilix";

import App from "./app";
import AppConfig from "./configs/app.config";
import DBConfig from "./configs/db.config";
import Database from "./db/database";
import ApplicationException from "./Exceptions/application.exception";
import UsersService from "./services/users.services";
import UsersRepository from "./repositories/users.repository";
import UsersModel from "./models/users.model";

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
    const container = createContainer({ injectionMode: InjectionMode.CLASSIC });

    container.register({
      app: asClass(App).singleton(),

      // Application Configuration

      appConfig: asClass(AppConfig).singleton(),
      // Database Configuration
      dbConfig: asClass(DBConfig).singleton(),
      // Database Object
      database: asClass(Database).singleton(),
      // Application Exception
      appException: asClass(ApplicationException).singleton(),

      // Repositories
      usersRepository: asClass(UsersRepository).singleton(),

      // Services
      usersService: asClass(UsersService).singleton(),

      // Models
      usersModel: asClass(UsersModel).singleton(),
    });

    return container;
  }
}
