/** @format */

import {
  before,
  controller,
  DELETE,
  GET,
  PATCH,
  POST,
  PUT,
  route,
} from "awilix-express";
import { Request, Response } from "express";
import BaseController from "./base.controller";
import multer from "multer";
import JWTHelper from "../helpers/jwt.helper";
import jwt from "jsonwebtoken";
import verifyAuthorization from "../middlewares/verifyAuthorization";
import VerifyTokenMiddleware from "../middlewares/verifyToken";
import App from "../app";
import { upload } from "../app";
import nodemailer from "nodemailer";
import { error } from "console";
import sharp from "sharp";
import { uploadPartner } from "../middlewares/partner.upload";
import { uploadBlog } from "../middlewares/blog.upload";

import fs from "fs";
import path from "path";
import { uploadNews } from "../middlewares/news.upload";

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "_")
    .replace(/-+/g, "_");
}

@route("/api/users")
export default class UsersController extends BaseController {
  usersService: any;
  usersRepository: any;
  appException: any;
  response: any;
  JWTHelper: any;
  //verifyToken: any;

  constructor(usersService, usersRepository, appException) {
    super();

    this.usersService = usersService;
    this.usersRepository = usersRepository;
    this.appException = appException;
    this.JWTHelper = new JWTHelper();
  }

  @route("/content/list")
  // @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getAllAsync(req: Request, res: Response): Promise<any> {
    try {
      const type = req.query.type as string;
      const page = req.query.page as string;

      const pageFields = ["home", "about", "impact"];
      const typeFields = [
        "carousel",
        "about",
        "initiative",
        "woa",
        "lar",
        "roots",
        "mission",
        "five_bold_goals",
        "how_we_work",
        "how_we_measure_impact",
        "impact_blogs",
      ];

      const users = await this.usersService.getAllAsync(type, page);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/reach")
  @GET()
  async getReachAsync(req: Request, res: Response): Promise<any> {
    try {
      const page = req.query.page as string;
      const type = "reach" as string;
      const users = await this.usersService.getReachAsync(type, page);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }
  @route("/impact")
  @GET()
  async getImpactAsync(req: Request, res: Response): Promise<any> {
    try {
      const page = req.query.page as string;
      const type = "impact" as string;
      const users = await this.usersService.getImpactAsync(type, page);
      // console.log(users);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }

  @route("/contact")
  @POST()
  async postContactAsync(req: Request, res: Response): Promise<any> {
    try {
      const { first_name, last_name, email, phone, message, departmentId } =
        req.body;
      const contactForm = await this.usersService.postContactAsync(
        first_name,
        last_name,
        email,
        phone,
        message,
        departmentId,
      );
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: contactForm,
        message: "Form submitted successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Form not submitted successfully.",
      });
    }
  }

  @route("/get-department")
  @GET()
  async getDepartmentIdAsync(req: Request, res: Response): Promise<any> {
    try {
      const departments = await this.usersService.getDepartmentIdAsync();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: departments,
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }

  @route("/submit-resume")
  @before([upload.single("resume")])
  @POST()
  async postSubmitResumeAsync(
    req: Request & { file?: Express.Multer.File },
    res: Response,
  ): Promise<any> {
    try {
      // const image = req.files.path;
      const { first_name, last_name, email, phone, consent } = req.body;
      const resume = req.file ? `uploads/${req.file.filename}` : null;
      const data = {
        first_name,
        last_name,
        email,
        phone,
        cv_url: resume,
        consent,
      };
      const result = await this.usersService.postSubmitResumeAsync(data);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data added successfully.",
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  //----------------------------------------------------------------------------------
  @route("/login")
  @POST()
  async postLoginAsync(req: Request, res: Response): Promise<any> {
    try {
      const { username, password } = req.body;
      const loggedIn = await this.usersService.postLoginAsync(
        username,
        password,
      );

      if (!loggedIn) {
        return res.status(401).json({
          isSuccess: false,
          error: "Invalid credentials.",
          data: null,
        });
      }
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: {
          accessToken: loggedIn.accessToken,
        },
        message: "Logged in successfully.",
      });
    } catch (error) {
      res.status(401).json({
        isSuccess: false,
        error: "Invalid Credentials",
        message: error.message || "Something went wrong.",
      });
    }
  }
  //----------------------------------------------------------------------------------
  @route("/get-pages")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getPagesAsync(req: Request, res: Response): Promise<any> {
    try {
      const allPages = await this.usersService.getPagesAsync();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: allPages,
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }
  @route("/get-page-types")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getPageTypesAsync(req: Request, res: Response): Promise<any> {
    try {
      const page = req.query.page as string;
      const pageTypes = await this.usersService.getPageTypesAsync(page);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: pageTypes,
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }

  @route("/add-content")
  @before([
    upload.fields([
      { name: "image", maxCount: 1 },
      { name: "pdf", maxCount: 1 },
    ]),
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
  ])
  @POST()
  async postAddContentAsync(
    req: Request & { file?: Express.Multer.File; user?: { id: number } },
    res: Response,
  ): Promise<any> {
    try {
      const user = req.user;
      const adminId = user.id;
      const { type, page, title, description, name, event, videoUrl, stats } =
        req.body;

      let finalImagePath = null;
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;

      if (files?.image?.[0]) {
        if (!files.image[0].mimetype.startsWith("image/")) {
          const fs = require("fs");
          if (files.image[0].path) {
            fs.unlinkSync(files.image[0].path);
          }
          return res.status(415).json({
            isSuccess: false,
            error: 415,
            message: "Invalid file type. Please upload a valid image.",
          });
        }
        const imagePath = files.image[0].path;

        const compressedPath = imagePath.replace(
          /(\.[\w\d_-]+)$/i,
          "-compressed.jpeg",
        );

        await sharp(imagePath).jpeg({ quality: 70 }).toFile(compressedPath);

        finalImagePath = compressedPath;
      }
      let finalVideoUrl;

      if (page === "impact" && type === "downloads") {
        if (files?.pdf?.[0]) {
          finalVideoUrl = `uploads/${files.pdf[0].filename}`;
        } else {
          throw new Error("File required.");
        }
      } else {
        finalVideoUrl = req.body.videoUrl;
      }

      const image = files?.image?.[0]
        ? `uploads/${files.image[0].filename}`
        : null;
      const data = {
        type,
        page,
        imageUrl: finalImagePath,
        title,
        description,
        name,
        event,
        videoUrl: finalVideoUrl,
        stats,
        adminId,
      };
      const result = await this.usersService.postAddContentAsync(data);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data added successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/get-content")
  // @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getAdminContentAsync(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.usersService.getAdminContentAsync();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      console.log(error);
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  // Get content by id
  @route("/get-content/:id")
  // @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getAdminContentByPageAsync(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;

      const data = await this.usersService.getAdminContentByPageAsync(id);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        data,
        message: "Content fetched successfully.",
      });
    } catch (error: any) {
      console.error("Error in getAdminContentByPageAsync (controller):", error);

      return res.status(500).json({
        isSuccess: false,
        error: error.message || "Internal Server Error",
        message: "Failed to fetch content.",
      });
    }
  }

  @route("/delete-content/:type/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PATCH()
  async deleteContentAsync(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;
      const type = req.params.type as string;
      enum statusEnum {
        Inactive = "0",
        Active = "1",
        SoftDelete = "2",
      }
      const status = req.body.status as statusEnum;
      if (!Object.values(statusEnum).includes(status)) {
        return res.status(400).json({
          isSuccess: false,
          error: "Invalid status value",
        });
      }
      const users = await this.usersService.deleteContentAsync(
        type,
        id,
        status,
      );
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/content/:type/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getByIdAsync(req: Request, res: Response): Promise<any> {
    try {
      const type = req.params.type as string;
      const id = req.params.id as string;
      const users = await this.usersService.getByIdAsync(type, id);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/edit-content/:id")
  @before([
    upload.fields([
      { name: "image", maxCount: 1 },
      { name: "pdf", maxCount: 1 },
    ]),
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
  ])
  @PATCH()
  async editContentAsync(
    req: Request & { user?: { id: number } },
    res: Response,
  ): Promise<any> {
    try {
      const user = req.user;
      const adminId = user.id;
      const type = req.body.types;
      const id = req.params.id as string;
      // const image =  req.file ? `uploads/${req.file.filename}` : null;
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;
      // const image = files?.image?.[0] ? `uploads/${files.image[0].filename}` : null;
      let image: string | null = null;
      if (files?.image?.[0]) {
        if (!files.image[0].mimetype.startsWith("image/")) {
          const fs = require("fs");
          if (files.image[0].path) {
            fs.unlinkSync(files.image[0].path);
          }
          return res.status(415).json({
            isSuccess: false,
            error: 415,
            message: "Invalid file type. Please upload a valid image.",
          });
        }
        image = `uploads/${files.image[0].filename}`;
      }

      let finalVideoUrl;
      if (type === "downloads") {
        finalVideoUrl = files?.pdf?.[0]
          ? `uploads/${files.pdf[0].filename}`
          : null;
      } else {
        finalVideoUrl = req.body.videoUrl;
      }

      if (type == "reach" || type == "impact") {
        const { stats, description } = req.body;
        const data = { stats, description };
        // console.log(data);
        const update = await this.usersService.editContentAsync(data, type, id);
      } else {
        let { title, description, name, event, imageUrl, alt_img } = req.body;
        if (!image) {
          const data = {
            title,
            description,
            name,
            event,
            videoUrl: finalVideoUrl,
            alt_img,
          };
          const update = await this.usersService.editContentWithoutImageAsync(
            data,
            type,
            id,
            adminId,
          );

          return res.status(200).json({
            isSuccess: true,
            error: "",
            message: "Content updated successfully",
          });
        } else {
          imageUrl = image;
        }

        const data = {
          title,
          description,
          name,
          event,
          imageUrl,
          videoUrl: finalVideoUrl,
          alt_img,
        };
        const update = await this.usersService.editContentAsync(
          data,
          type,
          id,
          adminId,
        );
      }
      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Content updated successfully",
      });
    } catch (error) {
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/add-page")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async postAddPageAsync(
    req: Request & { user?: { id: number } },
    res: Response,
  ): Promise<any> {
    try {
      const user = req.user;
      const adminId = user.id;
      const { name } = req.body;
      const slug = toSlug(name);
      let data = { name, slug };
      // console.log(data)
      const result = await this.usersService.postAddPageAsync(data, adminId);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Page added successfully.",
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/add-type")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async postAddTypeAsync(
    req: Request & { user?: { id: number } },
    res: Response,
  ): Promise<any> {
    try {
      const user = req.user;
      const adminId = user.id;
      const { name, page_id } = req.body;
      const slug = toSlug(name);
      let data = { name, slug, page_id };
      // console.log(data)
      const result = await this.usersService.postAddTypeAsync(data, adminId);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Type added successfully.",
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/get-report/:page_id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getReportAsync(req: Request, res: Response): Promise<any> {
    try {
      const page_id = req.params.page_id as string;
      const users = await this.usersService.getReportAsync(page_id);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/all-reports")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getAllReportsAsync(req: Request, res: Response): Promise<any> {
    try {
      // const page_id = req.params.page_id as string;
      const users = await this.usersService.getAllReportsAsync();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/add-report/:page_id")
  @before([
    upload.single("reportFile"),
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
  ])
  @POST()
  async postReportAsync(
    req: Request & { file?: Express.Multer.File },
    res: Response,
  ): Promise<any> {
    try {
      const page_id = req.params.page_id as string;
      const { dataArray } = req.body;
      if (dataArray.length === 0) {
        throw new Error("Data Input Required");
      }
      const parsedDataArray = JSON.parse(dataArray);
      // const reportFile =  req.file ? `uploads/${req.file.filename}` : null;
      const getPageName = await this.usersRepository.getPageName(page_id);
      const fileName = getPageName[0].slug.split("_").pop();

      if (req.file && req.file.mimetype !== "application/pdf") {
        const fs = require("fs");
        if (req.file.path) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(415).json({
          isSuccess: false,
          error: 415,
          message: "Invalid file type. Please upload a valid PDF.",
        });
      }

      const reportFile = req.file
        ? `uploads/reports/${fileName.toUpperCase()}/${fileName.toUpperCase()}_REPORT.pdf`
        : null;

      const result = await this.usersService.postReportAsync(
        page_id,
        parsedDataArray,
        reportFile,
      );

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data added successfully.",
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/get-report-by-id/:page_id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getReportByIdAsync(req: Request, res: Response): Promise<any> {
    try {
      const page_id = req.params.page_id as string;
      const users = await this.usersService.getReportByIdAsync(page_id);
      return res.status(200).json({
        // isSuccess: true,
        // error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/edit-report/:page_id")
  @before([
    upload.single("reportFile"),
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
  ])
  @PUT()
  async updateReportAsync(
    req: Request & { file?: Express.Multer.File },
    res: Response,
  ): Promise<any> {
    try {
      const page_id = req.params.page_id as string;
      const dataArray = req.body.dataArray;
      if (dataArray.length === 0) {
        throw new Error("Data Input Required");
      }
      const parsedDataArray =
        typeof dataArray === "string" ? JSON.parse(dataArray) : dataArray;
      const getPageName = await this.usersRepository.getPageName(page_id);
      const fileName = getPageName[0].slug.split("_").pop();

      if (req.file && req.file.mimetype !== "application/pdf") {
        const fs = require("fs");
        if (req.file.path) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(415).json({
          isSuccess: false,
          error: 415,
          message: "Invalid file type. Please upload a valid PDF.",
        });
      }

      // const timestamp = Date.now();
      // const reportFile =  req.file ? `uploads/reports/${fileName.toUpperCase()}/${fileName.toUpperCase()}_REPORT_${timestamp}.pdf` : null;
      let reportFile: string | null = null;

      if (req.file) {
        const fs = require("fs");
        const path = require("path");

        const timestamp = Date.now();
        const finalDir = `uploads/reports/${fileName.toUpperCase()}`;
        const finalPath = path.join(
          finalDir,
          `${fileName.toUpperCase()}_REPORT.pdf`,
        );

        fs.mkdirSync(finalDir, { recursive: true });

        fs.renameSync(req.file.path, finalPath);

        reportFile = finalPath;
      }
      const result = await this.usersService.updateReportAsync(
        page_id,
        parsedDataArray,
        reportFile,
      );

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data updated successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/delete-report/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async deleteReportAsync(req: Request, res: Response): Promise<any> {
    try {
      const id = req.params.id as string;

      const users = await this.usersService.deleteReportAsync(id);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data deleted successfully.",
      });
    } catch (error) {
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/change-password")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async updatePasswordAsync(
    req: Request & { user?: { id: number } },
    res: Response,
  ): Promise<any> {
    try {
      const userId = req.user?.id;
      const { oldPassword, newPassword } = req.body;
      const changedPasssword = await this.usersService.updatePasswordAsync(
        userId,
        oldPassword,
        newPassword,
      );

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Password updated successfully.",
      });
    } catch (error) {
      res.status(401).json({
        isSuccess: false,
        error: "Invalid Credentials",
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/get-contact-info")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getAdminContactInfoAsync(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.usersService.getAdminContactInfoAsync();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      res.status(404).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/student_login")
  @GET()
  async student_login(req: Request, res: Response): Promise<any> {
    try {
      this.usersService.validateStudentLogin().then((data) => {
        res.status(200).send(data);
      });
    } catch (error) {
      this.appException.handleException(error, res);
    }
  }

  @route("/get-headers")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getHeaders(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.usersService.getHeaders();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      //this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/update-headers")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async updateHeaders(req: Request, res: Response): Promise<any> {
    try {
      const dataArray = req.body.dataArray;

      console.log(dataArray.length);

      if (dataArray.length === 0) {
        throw new Error("Data Input Required");
      }
      const parsedDataArray =
        typeof dataArray === "string" ? JSON.parse(dataArray) : dataArray;

      const result = await this.usersService.updateHeaders(parsedDataArray);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data updated successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/get-seo-data/:pageId")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getSeoData(req: Request, res: Response): Promise<any> {
    try {
      const pageId = req.params.pageId as string;

      if (!pageId || pageId == "") {
        throw new Error("Page id is Required");
      }

      const seoData = await this.usersService.getSeoData(pageId);
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: seoData,
      });
    } catch (error) {
      //this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }

  @route("/update-seo")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async updateSeo(req: Request, res: Response): Promise<any> {
    try {
      const pageId = req.body.pageId ? req.body.pageId : "";
      const title = req.body.title ? req.body.title : "";
      const description = req.body.description ? req.body.description : "";
      const keywords = req.body.keywords ? req.body.keywords : [];

      if (!pageId || pageId == "") {
        throw new Error("Page id is Required");
      }

      if (!title || title == "") {
        throw new Error("Title is Required");
      }

      if (!description || description == "") {
        throw new Error("Description is Required");
      }

      if (!keywords || keywords.length == 0) {
        throw new Error("Keyword(s) is/are Required");
      }

      const result = await this.usersService.updateSeo(
        pageId,
        title,
        description,
        keywords,
      );

      console.log(result);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data updated successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message
          ? error.message
          : error || "Something went wrong.",
      });
    }
  }

  @route("/get-footers")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @GET()
  async getFooters(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.usersService.getFooters();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      //this.appException.handleException(error, res);
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message ? error.message : error || "Data Not Found.",
      });
    }
  }

  @route("/update-footer-content")
  @before([
    upload.fields([
      { name: "icon1", maxCount: 1 },
      { name: "icon2", maxCount: 1 },
      { name: "icon3", maxCount: 1 },
      { name: "icon4", maxCount: 1 },
    ]),
    //verifyAuthorization,
    //new VerifyTokenMiddleware().verifyToken,
  ])
  @POST()
  async postAddFooterContent(
    req: Request & { file?: Express.Multer.File },
    res: Response,
  ): Promise<any> {
    try {
      //const user = req.user;
      //const adminId = user.id;
      const adminId = 1;
      const { type, page, title, description, name, event, videoUrl, stats } =
        req.body;

      let icon1Path = "";
      const files = req.files as
        | { [fieldname: string]: Express.Multer.File[] }
        | undefined;

      if (files?.icon1?.[0]) {
        if (!files.icon1[0].mimetype.startsWith("image/")) {
          const fs = require("fs");
          if (files.icon1[0].path) {
            fs.unlinkSync(files.icon1[0].path);
          }
          return res.status(415).json({
            isSuccess: false,
            error: 415,
            message: "Invalid file type. Please upload a valid icon.",
          });
        }
        icon1Path = files.icon1[0].path;
      }
      let finalVideoUrl;

      if (page === "impact" && type === "downloads") {
        if (files?.pdf?.[0]) {
          finalVideoUrl = `uploads/${files.pdf[0].filename}`;
        } else {
          throw new Error("File required.");
        }
      } else {
        finalVideoUrl = req.body.videoUrl;
      }

      const image = files?.image?.[0]
        ? `uploads/${files.image[0].filename}`
        : null;
      const data = {
        type,
        page,
        //imageUrl: finalImagePath,
        title,
        description,
        name,
        event,
        videoUrl: finalVideoUrl,
        stats,
        adminId,
      };
      const result = await this.usersService.postAddContentAsync(data);

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data added successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }
  // update section
  @route("/update-section")
  //@before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async updateSection(req: Request, res: Response): Promise<any> {
    try {
      const dataArray = req.body;
      // console.log(dataArray);

      console.log(dataArray.length);
      // return dataArray;

      if (dataArray.length === 0) {
        throw new Error("Data Input Required");
      }
      const parsedDataArray =
        typeof dataArray === "string" ? JSON.parse(dataArray) : dataArray;
      console.log(parsedDataArray);

      const result = await this.usersService.updatSectionData(parsedDataArray);

      // return result;

      return res.status(200).json({
        isSuccess: true,
        error: "",
        message: "Data updated successfully.",
      });
    } catch (error) {
      res.status(400).json({
        error: 400,
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  //partner upload
  @route("/upsert-partner-logo")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    uploadPartner.array("files", 20), // <-- form-data key: files
  ])
  @POST()
  async upsertPartnerLogo(req: Request, res: Response) {
    try {
      const adminId = 1; // from token

      // Uploaded files (in same order as sent)
      const files = req.files as Express.Multer.File[];

      // Meta data array from form-data "data" field
      // data = '[{"id":1,"alt_img":"Updated Logo"}, ...]'
      const logos = JSON.parse(req.body.data || "[]");

      if (!Array.isArray(logos) || logos.length === 0) {
        return res.status(400).json({
          isSuccess: false,
          message: "No logo data provided.",
        });
      }

      const formattedLogos = logos.map((l: any, index: number) => {
        const file = files[index]; // map by index

        let imgUrl = l.img_url || null;

        // If new file uploaded for this index, override img_url
        if (file) {
          imgUrl = `/uploads/partner/${file.filename}`;
        }

        return {
          id: l.id || null, // if present -> update, else -> insert
          img_url: imgUrl,
          alt_img: l.alt_img || "",
          created_by: adminId,
          updated_by: adminId,
          status: 1,
        };
      });

      const result = await this.usersService.upsertPartnerLogos(formattedLogos);

      return res.status(200).json({
        isSuccess: true,
        message: "Logos upserted successfully.",
        data: result,
      });
    } catch (error: any) {
      console.error(error);
      return res.status(400).json({
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  @route("/partner-logos")
  @GET()
  async getPartnerLogo(req: Request, res: Response): Promise<any> {
    try {
      const users = await this.usersService.getAllPartnerLogo();
      return res.status(200).json({
        isSuccess: true,
        error: "",
        data: users,
      });
    } catch (error) {
      // this.appException.handleException(error, res);
      res.status(400).json({
        error: 404,
        isSuccess: false,
        message: error.message || "Data Not Found.",
      });
    }
  }
  @route("/upsert-stats")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async upsertStats(req: Request, res: Response) {
    try {
      const statsArray = req.body;
      const adminId = 1;

      // ✅ Validation: must be an array and not empty
      if (!Array.isArray(statsArray) || statsArray.length === 0) {
        return res.status(400).json({
          isSuccess: false,
          message: "Invalid input. Expected a non-empty array of objects.",
        });
      }

      // ✅ Validation: check each record
      for (const s of statsArray) {
        if (!s.id || !s.stats || !s.description) {
          return res.status(400).json({
            isSuccess: false,
            message:
              "Fields 'id', 'stats', and 'description' are mandatory for all records.",
            invalidRecord: s,
          });
        }
      }

      const formattedStats = statsArray.map((s) => ({
        id: s.id,
        stats: s.stats,
        description: s.description,
        updated_by: adminId,
        created_by: adminId,
        status: 1,
      }));

      const result = await this.usersService.upsertStats(formattedStats);

      res.status(200).json({
        isSuccess: true,
        message: "Stats upserted successfully.",
        data: result,
      });
    } catch (error: any) {
      console.error("Error in upsertStats:", error);
      res.status(400).json({
        isSuccess: false,
        message: error.message || "Something went wrong.",
      });
    }
  }

  // Blog Categories
  @route("/categories")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async createCategory(req: Request, res: Response) {
    try {
      const adminId = 1;
      const category = await this.usersService.createCategory(
        req.body,
        adminId,
      );
      res.status(201).json({ isSuccess: true, data: category });
    } catch (error: any) {
      res.status(400).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/categories")
  @GET()
  async getCategories(req: Request, res: Response) {
    try {
      const data = await this.usersService.getAllCategories();
      res.status(200).json({ isSuccess: true, data });
    } catch (error: any) {
      res.status(400).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/categories/:id")
  @GET()
  async getCategoryById(req: Request, res: Response) {
    try {
      const category = await this.usersService.getCategoryById(
        Number(req.params.id),
      );
      res.status(200).json({ isSuccess: true, data: category });
    } catch (error: any) {
      res.status(404).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/categories/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PUT()
  async updateCategory(req: Request, res: Response) {
    try {
      const adminId = 1;
      const category = await this.usersService.updateCategory(
        Number(req.params.id),
        req.body,
        adminId,
      );
      res.status(200).json({ isSuccess: true, data: category });
    } catch (error: any) {
      res.status(400).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/categories/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async softDeleteCategory(req: Request, res: Response) {
    try {
      const adminId = 1;
      const result = await this.usersService.softDeleteCategory(
        Number(req.params.id),
        adminId,
      );
      res.status(200).json({ isSuccess: true, data: result });
    } catch (error: any) {
      res.status(400).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/category-type")
  @GET()
  async getCategoryTypes(req: Request, res: Response) {
    try {
      const data = await this.usersService.getAllCategoryTypes(
        req.query.module,
      );
      res.status(200).json({ isSuccess: true, data });
    } catch (error: any) {
      res.status(400).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/category-type/:id")
  @GET()
  async getCategoryTypesById(req: Request, res: Response) {
    try {
      const category = await this.usersService.getCategoryTypesById(
        Number(req.params.id),
      );
      res.status(200).json({ isSuccess: true, data: category });
    } catch (error: any) {
      res.status(404).json({ isSuccess: false, message: error.message });
    }
  }

  @route("/blogs")
  @GET()
  async getBlogs(req: Request, res: Response) {
    try {
      const result = await this.usersService.getBlogs(req.query);

      res.status(200).json({
        isSuccess: true,
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }

  // More blog-related endpoints can be added here
  // ----- CREATE -----
  @route("/blog/create")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    // uploadBlog.single("image"), // form-data key: image
    uploadBlog.fields([
      { name: "image", maxCount: 1 },
      { name: "banner_image", maxCount: 1 },
      { name: "pdf", maxCount: 1 },
    ]),
  ])
  @POST()
  async createBlog(req: Request, res: Response) {
    try {
      // const adminId = 1; // or from token

      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];
      const banner_image = files?.banner_image?.[0];
      const pdf = files?.pdf?.[0];

      body.image_url = image ? `uploads/blogs/${image.filename}` : null;
      body.banner_image_url = null;

      if (!body.title) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Title is required" });
      }
      if (!body.category_Id) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Category is required" });
      }
      if (!body.category_type_id) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Type is required" });
      }
      if (!body.title) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Title is required" });
      }
      if (Number(body.status) === 3) {
        if (!banner_image) {
          return res.status(400).json({
            isSuccess: false,
            message: "Image for banner is required",
          });
        }
        body.banner_image_url = files
          ? `uploads/blogs/${banner_image.filename}`
          : null;
      }

      // image path
      body.image = files ? `uploads/${files.filename}` : null;

      body.created_by = adminId;
      body.updated_by = adminId;

      const categoryTypeId = Number(body.category_type_id);

      // Research (PDF)
      if (categoryTypeId === 2) {
        if (!pdf) {
          return res.status(400).json({
            isSuccess: false,
            message: "PDF file is required for research category",
          });
        }
        body.pdf_url = `uploads/blogs/${pdf.filename}`;
      }

      // Case Study (Video)
      // if (categoryTypeId === 3) {
      //   if (!body.video_url) {
      //     return res.status(400).json({
      //       isSuccess: false,
      //       message: "Video URL is required for video category",
      //     });
      //   }
      // }

      const result = await this.usersService.createBlog(body);

      return res.json({
        isSuccess: true,
        message: "Blog created successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }
  // ----- UPDATE -----
  @route("/blog/update/:id")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    // uploadBlog.single("image"), // optional new image
    uploadBlog.fields([
      { name: "image", maxCount: 1 },
      { name: "banner_image", maxCount: 1 },
      { name: "pdf", maxCount: 1 },
    ]),
  ])
  @PUT()
  async updateBlog(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      // const adminId = 1; // from token
      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];
      const banner_image = files?.banner_image?.[0];
      const pdf = files?.pdf?.[0];

      // if new image uploaded, set new image_url
      if (image) {
        body.image_url = `uploads/blogs/${image.filename}`;
      }
      if (banner_image) {
        body.banner_image_url = `uploads/blogs/${banner_image.filename}`;
      }
      // else body.image_url undefined → repo keeps old one

      // if (
      //   Number(body.status) === 3 &&
      //   !banner_image &&
      //   !body.banner_image_url
      // ) {
      //   return res.status(400).json({
      //     isSuccess: false,
      //     message: "Image for banner is required",
      //   });
      // }

      const categoryTypeId = Number(body.category_type_id);

      // RESEARCH (PDF)
      if (categoryTypeId === 2) {
        if (pdf) {
          body.pdf_url = `uploads/blogs/${pdf.filename}`;
        }
        // if no new pdf uploaded, repo keeps old one
      }

      // CASE STUDY (VIDEO)
      // if (categoryTypeId === 3) {
      //   if (!body.video_url) {
      //     return res.status(400).json({
      //       isSuccess: false,
      //       message: "Video URL is required for video type",
      //     });
      //   }
      // }

      body.updated_by = adminId;

      const result = await this.usersService.updateBlog(id, body);

      return res.json({
        isSuccess: true,
        message: "Blog updated successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  // ----- DELETE Blog -----
  @route("/blog/delete/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async deleteBlog(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await this.usersService.deleteBlog(id);

      return res.json({ isSuccess: true, message: "Blog deleted" });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  // ----- GET ONE -----
  @route("/blog/:id")
  @GET()
  async getBlogById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const data = await this.usersService.getBlogById(id);

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }
  // slug
  @route("/blog/slug/:slug")
  @GET()
  async getBlogBySlug(req: Request, res: Response) {
    try {
      const slug = req.params.slug;

      const data = await this.usersService.getBlogBySlug(slug);

      return res.json({
        isSuccess: true,
        data,
      });
    } catch (err: any) {
      return res.status(400).json({
        isSuccess: false,
        message: err.message,
      });
    }
  }

  // ----- GET ALL -----
  @route("/allbogs")
  @GET()
  async getAllBlogs(req: Request, res: Response) {
    try {
      const data = await this.usersService.getAllBlogs();
      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/view-count/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PUT()
  async updateViewCount(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const result = await this.usersService.incrementViewCount(id);

      return res.json({
        isSuccess: true,
        message: "View count updated",
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }

  @route("/newsroom")
  @GET()
  async getNews(req: Request, res: Response) {
    try {
      const result = await this.usersService.getNews(req.query);

      res.status(200).json({
        isSuccess: true,
        data: result,
      });
    } catch (error: any) {
      res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }
  // ----- GET ONE -----
  @route("/news/:id")
  @GET()
  async getNewsById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const data = await this.usersService.getNewsById(id);

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/blogs/:id/:status")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PUT()
  async blogsStatusUpdate(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const user = (req as any).user;
      const updated_by = user.roleId;

      const status = Number(req.params.status);

      const result = await this.usersService.blogsStatusUpdate(
        id,
        status,
        updated_by,
      );

      return res.json({
        isSuccess: true,
        message: "Status updated",
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }

  @route("/news/:id/:status")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PUT()
  async newsStatusUpdate(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const user = (req as any).user;
      const updated_by = user.roleId;

      const status = Number(req.params.status);

      const result = await this.usersService.newsStatusUpdate(
        id,
        status,
        updated_by,
      );

      return res.json({
        isSuccess: true,
        message: "Status updated",
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }

  // ----- CREATE -----
  @route("/news/create")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    uploadNews.fields([
      { name: "image", maxCount: 1 },
      { name: "banner_image", maxCount: 1 },
    ]),
  ])
  @POST()
  async createNews(req: Request, res: Response) {
    try {
      // const adminId = 1; // or from token
      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];
      const banner_image = files?.banner_image?.[0];

      body.image_url = image ? `uploads/news/${image.filename}` : null;
      body.banner_image_url = null;

      if (!body.title) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Title is required" });
      }
      if (Number(body.status) === 3) {
        if (!banner_image) {
          return res.status(400).json({
            isSuccess: false,
            message: "Image for banner is required",
          });
        }
        body.banner_image_url = files
          ? `uploads/news/${banner_image.filename}`
          : null;
      }

      // image path
      body.image = files ? `uploads/news/${files.filename}` : null;

      body.created_by = adminId;
      body.updated_by = adminId;

      const result = await this.usersService.createNews(body);

      return res.json({
        isSuccess: true,
        message: "News created successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  @route("/newsroom/news/update/:id")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    uploadNews.fields([
      { name: "image", maxCount: 1 },
      { name: "banner_image", maxCount: 1 },
    ]),
  ])
  @PUT()
  async updateNews(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      // const adminId = 1;

      const user = (req as any).user;

      const adminId = user.roleId;
      // const userId = user.id;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];
      const banner_image = files?.banner_image?.[0];

      // if new image uploaded, set new image_url
      if (image) {
        body.image_url = `uploads/news/${image.filename}`;
      }
      if (banner_image) {
        body.banner_image_url = `uploads/news/${banner_image.filename}`;
      }
      // else body.image_url undefined → repo keeps old one

      if (Number(body.status) !== 3 && banner_image) {
        return res.status(400).json({
          isSuccess: false,
          message: "Banner image is only allowed when status is active",
        });
      }

      // if (
      //   Number(body.status) === 3 &&
      //   !banner_image &&
      //   !body.banner_image_url
      // ) {
      //   return res.status(400).json({
      //     isSuccess: false,
      //     message: "Image for banner is required",
      //   });
      // }

      body.updated_by = adminId;

      const result = await this.usersService.updateNews(id, body);

      return res.json({
        isSuccess: true,
        message: "News updated successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  // ----- DELETE News -----
  @route("/news/delete/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async deleteNews(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await this.usersService.deleteNews(id);

      return res.json({ isSuccess: true, message: "News deleted" });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/social-media")
  @GET()
  async getSocialMedia(req: Request, res: Response) {
    try {
      const data = await this.usersService.getSocialMedia();

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/social-media/create")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    upload.fields([{ name: "image", maxCount: 1 }]),
  ])
  @POST()
  async createSocialMedia(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];

      body.image_url = image ? `uploads/${image.filename}` : null;

      if (!body.title) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "Title is required" });
      }

      // image path
      body.image = files ? `uploads/${files.filename}` : null;

      body.created_by = adminId;
      body.updated_by = adminId;

      const result = await this.usersService.createSocialMedia(body);

      return res.json({
        isSuccess: true,
        message: "Social Media created successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  @route("/social-media/:id")
  @GET()
  async getSocialMediaById(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      const data = await this.usersService.getSocialMediaById(id);

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/social-media/update/:id")
  @before([
    verifyAuthorization,
    new VerifyTokenMiddleware().verifyToken,
    upload.fields([{ name: "image", maxCount: 1 }]),
  ])
  @PUT()
  async updateSocialMedia(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;
      const files = (req as any).files;

      const image = files?.image?.[0];

      // if new image uploaded, set new image_url
      if (image) {
        body.image_url = `uploads/${image.filename}`;
      }

      // else body.image_url undefined → repo keeps old one

      body.updated_by = adminId;

      const result = await this.usersService.updateSocialMedia(id, body);

      return res.json({
        isSuccess: true,
        message: "Social Media updated successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  @route("/social-media/delete/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async deleteSocialMedia(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await this.usersService.deleteSocialMedia(id);

      return res.json({ isSuccess: true, message: "Social Media deleted" });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  @route("/social-media/:id/:status")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @PUT()
  async socialMediaStatusUpdate(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);

      const user = (req as any).user;
      const updated_by = user.roleId;

      const status = Number(req.params.status);

      const result = await this.usersService.socialMediaStatusUpdate(
        id,
        status,
        updated_by,
      );

      return res.json({
        isSuccess: true,
        message: "Status updated",
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({
        isSuccess: false,
        message: error.message,
      });
    }
  }

  // =======================================================================  ROLE PAGE MAPPING =======================================================================

  // ----- GET ROLE -----
  @route("/role")
  @GET()
  async getRole(req: Request, res: Response) {
    try {
      const data = await this.usersService.getRole();

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  // ----- GET ROLE PAGE MAPPING -----
  @route("/role-mapping")
  @GET()
  async getRolePageMapping(req: Request, res: Response) {
    try {
      // const id = Number(req.params.id);
      const data = await this.usersService.getRolePageMapping();

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  // ----- CREATE -----
  @route("/role-mapping/create")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async createRolePageMapping(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;

      if (!body.roleId || !body.pageId) {
        return res
          .status(400)
          .json({ isSuccess: false, message: "RoleId and PageId is required" });
      }

      const data = {
        roleId: Number(body.roleId),
        pageId: Number(body.pageId),
        status: body.status ?? 1,
        createdBy: adminId,
        updatedBy: adminId,
      };

      const result = await this.usersService.createRolePageMapping(data);

      return res.json({
        isSuccess: true,
        message: "Role Page Mapping created successfully",
        data: result,
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  // ----- GET USER -----
  @route("/sub-user")
  @GET()
  async getUser(req: Request, res: Response) {
    try {
      const data = await this.usersService.getUser();

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  // ----- CREATE USER -----
  @route("/sub-user/create")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @POST()
  async createUser(req: Request, res: Response) {
    try {
      const user = (req as any).user;
      const adminId = user.roleId;

      const body: any = req.body;

      body.createdBy = adminId;
      body.updatedBy = adminId;

      const result = await this.usersService.createUser(body);

      return res.json({
        isSuccess: true,
        message: "New user created successfully",
      });
    } catch (err: any) {
      console.error(err);
      return res.status(400).json({
        isSuccess: false,
        message: err.message || "Something went wrong",
      });
    }
  }

  @route("/sub-user/delete/:id")
  @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
  @DELETE()
  async deleteUser(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      await this.usersService.deleteUser(id);

      return res.json({ isSuccess: true, message: "User deleted" });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }

  // ----- LATEST AT RUPANTAR -----
  @route("/latest-section")
  @GET()
  async getLatestAtRupantar(req: Request, res: Response) {
    try {
      const data = await this.usersService.getLatestAtRupantar();

      return res.json({ isSuccess: true, data });
    } catch (err: any) {
      return res.status(400).json({ isSuccess: false, message: err.message });
    }
  }
}
