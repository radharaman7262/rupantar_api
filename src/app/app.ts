require("dotenv").config();
import bodyParser from "body-parser";
import compression from "compression";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import xss from "xss-clean";
import multer from "multer";
import fileUpload from "express-fileupload";
import { loadControllers, scopePerRequest } from "awilix-express";
import path from "path";
import { rateLimit } from "express-rate-limit";
import fs from "fs";

export const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix);
  },
});
export const upload = multer({ storage: storage });
export default class App {
  appConfig: any;
  constructor(appConfig) {
    this.appConfig = appConfig;
  }

  swaggerOption = {
    swaggerDefinition: (swaggerJsdoc.Options = {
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

  swaggerDocs = swaggerJsdoc(this.swaggerOption);

  start(container, callback) {
    const app = this._create(container);
    const port = this.appConfig.port;

    app.listen(port, callback(port));
  }

  _create(container) {
    const app = express();

    app.use(express.json({ limit: "50mb" }));
    app.use("/uploads", express.static(path.resolve("uploads")));
    // app.use(this.upload.any());
    // app.use(multer().single('image'));
    // app.use(fileUpload());
    app.use(compression());
    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(bodyParser.json());
    app.use(
      cors({
        origin: "*",
        methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
        // "Access-Control-Allow-Headers": true,
        // "Access-Control-Allow-Credentials": true,
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
      })
    );

    app.get('/image/:imagename', (req, res) => {
      const image = req.params.imagename;

      const imagepath = path.resolve(`uploads/${image}`);

      if(fs.existsSync(imagepath)) {
        res.sendFile(imagepath);
      }else{
        res.status(404).send('No file found...');
      }
    });

    app.get('/reports/:folder/:filename', (req, res) => {
      const filename = req.params.filename;
      const folder = req.params.folder;

      const filepath = path.resolve(`uploads/reports/${folder}/${filename}`);

      console.log(filepath);

      if(fs.existsSync(filepath)) {
        res.sendFile(filepath);
      }else{
        res.status(404).send('No file found...');
      }
    });

    app.use(helmet());
    //app.use(xss());
    app.use("/rest-api", swaggerUi.serve, swaggerUi.setup(this.swaggerDocs));
    app.use(scopePerRequest(container));
    app.use(loadControllers("controllers/*.controller.ts", { cwd: __dirname }));

    app.use(this.limiter);

    return app;
  }

  limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
  });
}
