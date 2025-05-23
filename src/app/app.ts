import bodyParser from "body-parser";
import compression from "compression";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import xss from "xss-clean";
import fileUpload from "express-fileupload";
import { loadControllers, scopePerRequest } from "awilix-express";
import path from "path";
import rateLimit from "express-rate-limit";

import mysql from "mysql2";
import { getUsers } from "./repositories/user.repository";
//------------------------------------------------------------------------

export default class App {
	appConfig: any;
	swaggerOption: any;
	swaggerDocs: any;

	constructor(appConfig) {
		this.appConfig = appConfig;
	}

	start(container, callback) {
		const app = this._create(container);
		const port = this.appConfig.port;

		app.listen(port, callback(port));
	}

	_create(container) {
		const app = express();

		// console.log(this.appConfig);

		this.swaggerOption = {
			swaggerDefinition: (swaggerJsdoc.Options = {
				info: {
					version: this.appConfig.applicationVersion,
					title: this.appConfig.applicationTitle,
					description: this.appConfig.description,
					contact: {
						name: this.appConfig.developer,
					},
					servers: [this.appConfig.host],
				},
			}),
			// apis: ["index.js", "./routes/*.js"],
			apis: [`${__dirname}/controllers/*.controller.ts`],
		};

		this.swaggerDocs = swaggerJsdoc(this.swaggerOption);

		const limiter = rateLimit({
			windowMs: this.appConfig.max_retry_time_limit, // 15 minutes
			max: this.appConfig.max_retry_api, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
			message: this.appConfig.max_retry_limit_message,
			standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
			legacyHeaders: false, // Disable the `X-RateLimit-*` headers
		});

		app.use(express.json({ limit: "50mb" }));
		app.use("/uploads", express.static("uploads"));
		// app.use(this.upload.any());
		app.use(fileUpload());
		app.use(compression());
		app.use(bodyParser.urlencoded({ extended: false }));
		app.use(bodyParser.json());
		app.use(
			cors({
				origin: "*",
				optionsSuccessStatus: 200,
			})
		);
		app.use(helmet());
		app.use(xss());
		app.use(limiter);
		app.use("/rest-api", swaggerUi.serve, swaggerUi.setup(this.swaggerDocs));

		app.use(scopePerRequest(container));
		app.use(loadControllers("controllers/*.controller.ts", { cwd: __dirname }));

		//------------------------------------------------------------------------------------------------------------------------------------------
		app.get("/data",async (req, res) => {
		const data = await getUsers();
		// console.log(data, "DataCheck");
		// res.send(`<h1>Data Page</h1>
		//   <p>${data[0]}</p>`);
		console.log("abc     ",data);

		});

		return app;
	}
}
