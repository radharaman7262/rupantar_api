"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv").config();
const body_parser_1 = __importDefault(require("body-parser"));
const compression_1 = __importDefault(require("compression"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
// import multer from "multer";
const express_fileupload_1 = __importDefault(require("express-fileupload"));
const awilix_express_1 = require("awilix-express");
const express_rate_limit_1 = require("express-rate-limit");
class App {
    constructor(appConfig) {
        this.swaggerOption = {
            swaggerDefinition: (swagger_jsdoc_1.default.Options = {
                info: {
                    version: "3.0.0",
                    title: "AuroScholar",
                    description: "API documentation",
                    contact: {
                        name: "Shajman ",
                    },
                    //servers: ["http://localhost:3000/"],
                },
            }),
            // apis: ["index.js", "./routes/*.js"],
            apis: [`${__dirname}/controllers/*.controller.ts`],
        };
        this.swaggerDocs = (0, swagger_jsdoc_1.default)(this.swaggerOption);
        this.limiter = (0, express_rate_limit_1.rateLimit)({
            windowMs: 15 * 60 * 1000,
            max: 1000,
            standardHeaders: true,
            legacyHeaders: false,
        });
        this.appConfig = appConfig;
    }
    start(container, callback) {
        const app = this._create(container);
        const port = this.appConfig.port;
        app.listen(port, callback(port));
    }
    _create(container) {
        const app = (0, express_1.default)();
        app.use(express_1.default.json({ limit: "50mb" }));
        app.use("/uploads", express_1.default.static("uploads"));
        // app.use(this.upload.any());
        app.use((0, express_fileupload_1.default)());
        app.use((0, compression_1.default)());
        app.use(body_parser_1.default.urlencoded({ extended: false }));
        app.use(body_parser_1.default.json());
        app.use((0, cors_1.default)({
            origin: "*",
            methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
            "Access-Control-Allow-Headers": true,
            "Access-Control-Allow-Credentials": true,
        }));
        app.use((0, helmet_1.default)());
        //app.use(xss());
        app.use("/rest-api", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(this.swaggerDocs));
        app.use((0, awilix_express_1.scopePerRequest)(container));
        app.use((0, awilix_express_1.loadControllers)("controllers/*.controller.ts", { cwd: __dirname }));
        app.use(this.limiter);
        return app;
    }
}
exports.default = App;
