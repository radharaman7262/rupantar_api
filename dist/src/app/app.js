"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = exports.storage = void 0;
require("dotenv").config();
const body_parser_1 = __importDefault(require("body-parser"));
const compression_1 = __importDefault(require("compression"));
const swagger_jsdoc_1 = __importDefault(require("swagger-jsdoc"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const multer_1 = __importDefault(require("multer"));
const awilix_express_1 = require("awilix-express");
const path_1 = __importDefault(require("path"));
const express_rate_limit_1 = require("express-rate-limit");
const fs_1 = __importDefault(require("fs"));
exports.storage = multer_1.default.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path_1.default.extname(file.originalname);
        cb(null, file.fieldname + "-" + uniqueSuffix);
    },
});
exports.upload = (0, multer_1.default)({ storage: exports.storage });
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
        app.use("/uploads", express_1.default.static(path_1.default.resolve("uploads")));
        // app.use(this.upload.any());
        // app.use(multer().single('image'));
        // app.use(fileUpload());
        app.use((0, compression_1.default)());
        app.use(body_parser_1.default.urlencoded({ extended: false }));
        app.use(body_parser_1.default.json());
        app.use((0, cors_1.default)({
            origin: "*",
            methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
            "Access-Control-Allow-Headers": true,
            "Access-Control-Allow-Credentials": true,
        }));
        app.get('/image/:imagename', (req, res) => {
            const image = req.params.imagename;
            const imagepath = path_1.default.resolve(`uploads/${image}`);
            if (fs_1.default.existsSync(imagepath)) {
                res.sendFile(imagepath);
            }
            else {
                res.status(404).send('No file found...');
            }
        });
        app.get('/reports/:folder/:filename', (req, res) => {
            const filename = req.params.filename;
            const folder = req.params.folder;
            const filepath = path_1.default.resolve(`uploads/reports/${folder}/${filename}`);
            console.log(filepath);
            if (fs_1.default.existsSync(filepath)) {
                res.sendFile(filepath);
            }
            else {
                res.status(404).send('No file found...');
            }
        });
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
