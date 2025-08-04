"use strict";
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
const base_service_1 = __importDefault(require("./base.service"));
const jwt_helper_1 = __importDefault(require("../helpers/jwt.helper"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const console_1 = require("console");
const nodemailer_1 = __importDefault(require("nodemailer"));
require("dotenv/config");
class UsersService extends base_service_1.default {
    constructor(usersRepository) {
        super();
        this.usersRepository = usersRepository;
        this.JWTHelper = new jwt_helper_1.default();
    }
    getAllAsync(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getContent(type, page);
                const imageURL = process.env.IMAGE_URL || "";
                for (const item of a) {
                    if (item.imageUrl == 0)
                        item.imageUrl = null;
                    else
                        item.imageUrl = imageURL + item.imageUrl;
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    getReachAsync(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            const a = yield this.usersRepository.getReachContent(type, page);
            return a;
        });
    }
    getImpactAsync(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getImpactContent(type, page);
                const imageURL = process.env.IMAGE_URL || "";
                for (const item of a) {
                    item.url = imageURL + item.url;
                    // console.log(item.url)
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
            // return await this.usersRepository.getImpactContent(type,page);
        });
    }
    getDepartmentIdAsync() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.usersRepository.getDepartmentId();
        });
    }
    getPagesAsync() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.usersRepository.getPages();
        });
    }
    getPageTypesAsync(page) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.usersRepository.getPageTypes(page);
        });
    }
    postSubmitResumeAsync(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { first_name, last_name, email, cv_url, phone, consent } = data;
            if (!first_name || !last_name || !email || !cv_url || !consent) {
                throw new Error("Missing required fields.");
            }
            const phone_regex = /^[6-9]\d{9}$/;
            if (!phone_regex.test(phone)) {
                throw new Error("Invalid phone number format.");
            }
            const email_regex = /^[a-z][a-zA-Z0-9._]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,}$/;
            if (!email_regex.test(email)) {
                throw new Error("Invalid email format.");
            }
            return yield this.usersRepository.postSubmitResume(data);
        });
    }
    sendEmail(to, subject, body) {
        return __awaiter(this, void 0, void 0, function* () {
            const transporter = nodemailer_1.default.createTransport({
                service: "gmail",
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASSWORD
                }
            });
            const mailOptions = {
                from: process.env.EMAIL_USER,
                to,
                subject,
                body,
                html: `${body}`,
            };
            return transporter.sendMail(mailOptions);
        });
    }
    postContactAsync(first_name, last_name, email, phone, message, departmentId) {
        return __awaiter(this, void 0, void 0, function* () {
            const full_name = `${first_name} ${last_name}`;
            const phone_regex = /^[6-9]\d{9}$/;
            if (!phone_regex.test(phone)) {
                throw new Error("Invalid phone number format.");
            }
            const email_regex = /^[a-z][a-zA-Z0-9._]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,}$/;
            if (!email_regex.test(email)) {
                throw new Error("Invalid email format.");
            }
            if (!first_name ||
                !last_name ||
                !email ||
                !phone ||
                !message ||
                !departmentId) {
                throw new Error("All fields are mandatory");
            }
            const validDepartment = yield this.usersRepository.getDepartmentById(departmentId);
            if (validDepartment.length === 0) {
                throw new Error("Invalid department ID.");
            }
            const data = validDepartment[0];
            const subject = `Contact Page Form from ${full_name}`;
            const emailBody = `
      Hi ${data.name} Department,<br><br>
      
      Form Details: <br>
      Name: ${full_name}, <br>
      Email: ${email}, <br>
      Mobile Number: ${phone}, <br>
      Message: ${message} <br><br>

      Regards, <br>
      Rupantar <br>
    `;
            yield this.sendEmail(data.email, subject, emailBody);
            return yield this.usersRepository.postContactForm(full_name, email, phone, message, departmentId);
        });
    }
    postLoginAsync(username, password) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!username || !password) {
                throw new Error("Username and password are required.");
            }
            const admin = yield this.usersRepository.postLoggedIn(username, password);
            const rows = admin[0];
            if (!rows || rows.length === 0) {
                throw new Error("User not found");
            }
            const hashedPassword = String(rows[0].password);
            const isMatch = yield bcrypt_1.default.compare(password, hashedPassword);
            if (!isMatch) {
                throw new Error("Invalid credentials");
            }
            const tokenPayload = {
                id: rows[0].id || "1",
                username: rows[0].username,
            };
            const { accessToken } = yield this.JWTHelper.generateToken(tokenPayload);
            return {
                accessToken,
                username: rows[0].username,
            };
        });
    }
    postAddContentAsync(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { type, page, title, description, name, event, videoUrl, stats, imageUrl, adminId } = data;
            if (!type || !page) {
                throw new Error("Missing required fields: type and page are mandatory.");
            }
            // if (page === "home" || page === "about" || page === "impact") {
            //   if (type === "carousel") {
            //     if (!imageUrl || !title || !description) {
            //       throw new Error(
            //         "Missing required fields for home/carousel: imageUrl, title, description"
            //       );
            //     }
            //   } else if (
            //     type === "about" ||
            //     type === "roots" ||
            //     type === "how_we_work" ||
            //     type === "how_we_measure_impact"
            //   ) {
            //     if (!title || !description || !videoUrl) {
            //       throw new Error("Missing required fields");
            //     }
            //   } else if (type === "initiative") {
            //     if (!title || !description || !imageUrl) {
            //       throw new Error("Missing required fields");
            //     }
            //   } else if (type === "reach" || type === "impact") {
            //     if (!stats || !description) {
            //       throw new Error("Missing required fields");
            //     }
            //   } else if (type === "woa") {
            //     if (!name || !title || !description || !imageUrl) {
            //       throw new Error("Missing required fields");
            //     }
            //   } else if (type === "lar" || type === "impact_blogs") {
            //     if (!event || !title || !description || !imageUrl) {
            //       throw new Error("Missing required fields");
            //     }
            //   } else if (type === "mission" || type === "five_bold_goals") {
            //     if (!title || !description) {
            //       throw new Error(`Missing required fields`);
            //     }
            //   }
            // }
            return yield this.usersRepository.postAddContent(data);
        });
    }
    getAdminContentAsync() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getAdminContent();
                const imageURL = process.env.IMAGE_URL || "";
                for (const item of a) {
                    item.imageUrl = imageURL + item.imageUrl;
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    deleteContentAsync(type, id, status) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.usersRepository.deleteAdminContent(type, id, status);
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    getByIdAsync(type, id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getById(type, id);
                if (!(type === "reach" || type === "impact")) {
                    const imageURL = process.env.IMAGE_URL || "";
                    // for (const item of a) {
                    //   if (item.imageUrl == 0) item.imageUrl = null;
                    //   else item.imageUrl = imageURL + item.imageUrl;
                    // }
                }
                if (!a[0]) {
                    throw console_1.error;
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    editContentAsync(data, type, id, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.usersRepository.editContent(data, type, id, adminId);
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    postAddPageAsync(data, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.usersRepository.postAddPage(data, adminId);
        });
    }
    postAddTypeAsync(data, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.usersRepository.postAddType(data, adminId);
        });
    }
    getReportAsync(page_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getReport(page_id);
                const reportURL = process.env.IMAGE_URL || "";
                for (const item of a) {
                    if (item.url == 0)
                        item.url = null;
                    else
                        item.url = reportURL + item.url;
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    postReportAsync(page_id, dataArray, reportFile) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!reportFile) {
                    // console.log('error report');
                    throw new Error("Upload the Report file");
                }
                return yield this.usersRepository.postReport(page_id, dataArray, reportFile);
            }
            catch (error) {
                throw error;
            }
        });
    }
    getReportByIdAsync(page_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getReportById(page_id);
                const reportURL = process.env.IMAGE_URL || "";
                for (const item of a) {
                    if (item.url == 0)
                        item.url = null;
                    else
                        item.url = reportURL + item.url;
                }
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    updateReportAsync(page_id, dataArray, reportFile) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!reportFile) {
                    throw new Error("Upload the Report file");
                }
                return yield this.usersRepository.updateReport(page_id, dataArray, reportFile);
            }
            catch (error) {
                throw error;
            }
        });
    }
    deleteReportAsync(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.usersRepository.deleteReport(id);
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    updatePasswordAsync(userId, oldPassword, newPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                if (!oldPassword || !newPassword) {
                    throw new Error("All fields are required.");
                }
                const user = yield this.usersRepository.getUserById(userId);
                if (!user) {
                    throw new Error("User not found.");
                }
                const isMatch = yield bcrypt_1.default.compare(oldPassword, user.password);
                if (!isMatch) {
                    throw new Error("Enter correct old password.");
                }
                const hashedPassword = yield bcrypt_1.default.hash(newPassword, 10);
                return yield this.usersRepository.updatePassword(userId, hashedPassword);
            }
            catch (error) {
                throw error;
            }
        });
    }
    getAdminContactInfoAsync() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const a = yield this.usersRepository.getAdminContactInfo();
                return a;
            }
            catch (_a) {
                throw console_1.error;
            }
        });
    }
    // Validate all login data and make login
    validateStudentLogin() {
        return __awaiter(this, void 0, void 0, function* () {
            const { accessToken, refreshToken } = yield this.JWTHelper.generateToken({
                id: "1",
                name: "shajman",
            });
            return {
                accessToken: accessToken,
                refreshToken: refreshToken,
            };
        });
    }
}
exports.default = UsersService;
