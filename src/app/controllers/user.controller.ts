import { before, controller, GET, POST, route } from "awilix-express";
import { Request, Response } from "express";
import BaseController from "./base.controller";
import verifyAuthorization from "../middlewares/verifyAuthorization";
import VerifyTokenMiddleware from "../middlewares/verifyToken";
import urlencode from "rawurlencode";
import axios from "axios";
import Validator from "validatorjs";
import emailvalidator from "email-validator";

import JWTHelper from "../helpers/jwt.helper";
import userRule from "../validations/user.rule";

@route("/api/users")
export default class UserController extends BaseController {
	userService: any;
	appException: any;
	response: any;
	JWTHelper: any;
	//verifyToken: any;

	constructor(userService, appException) {
		super();

		this.userService = userService;
		this.appException = appException;
		this.JWTHelper = new JWTHelper();
	}

	@route("/list")
	// @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
	@GET()
	async getAllAsync(req: Request, res: Response): Promise<any> {
		try {
			this.userService
				.getAllAsync()
				.then((response) => {
					return res.status(200).json(response);
				})
				.catch((error) => {
					this.appException.handleException(error, res);
				});
		} catch (error) {
			this.appException.handleException(error, res);
		}
	}

	@route("/create")
	// @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
	@POST()
	async create(req: Request, res: Response): Promise<any> {
		try {
			let validation = new Validator(req.body, userRule);

			if (validation.passes()) {
				this.userService
					.create(req.body)
					.then((response: any) => {
						return res.status(200).json(response);
					})
					.catch((error) => {
						this.appException.handleException(error.message, res);
					});
			} else {
				this.appException.handleException("Data validation failed...", res);
			}
		} catch (error) {
			this.appException.handleException("Something bad happened...", res);
		}
	}
}
