"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
const awilix_express_1 = require("awilix-express");
const base_controller_1 = __importDefault(require("./base.controller"));
const verifyAuthorization_1 = __importDefault(require("../middlewares/verifyAuthorization"));
const verifyToken_1 = __importDefault(require("../middlewares/verifyToken"));
const app_1 = require("../app");
const sharp_1 = __importDefault(require("sharp"));
function toSlug(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '_')
        .replace(/-+/g, '_');
}
let UsersController = class UsersController extends base_controller_1.default {
    //verifyToken: any;
    constructor(usersService, usersRepository, appException) {
        super();
        this.usersService = usersService;
        this.usersRepository = usersRepository;
        this.appException = appException;
        //this.JWTHelper = new JWTHelper();
    }
    getAllAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const type = req.query.type;
                const page = req.query.page;
                const pageFields = ['home', 'about', 'impact'];
                const typeFields = ['carousel', 'about', 'initiative', 'woa', 'lar', 'roots', 'mission', 'five_bold_goals', 'how_we_work', 'how_we_measure_impact', 'impact_blogs'];
                const users = yield this.usersService.getAllAsync(type, page);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    getReachAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = req.query.page;
                const type = "reach";
                const users = yield this.usersService.getReachAsync(type, page);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    getImpactAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = req.query.page;
                const type = "impact";
                const users = yield this.usersService.getImpactAsync(type, page);
                // console.log(users);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    postContactAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { first_name, last_name, email, phone, message, departmentId } = req.body;
                const contactForm = yield this.usersService.postContactAsync(first_name, last_name, email, phone, message, departmentId);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: contactForm,
                    message: 'Form submitted successfully.',
                });
            }
            catch (error) {
                res.status(400).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Form not submitted successfully.',
                });
            }
        });
    }
    getDepartmentIdAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const departments = yield this.usersService.getDepartmentIdAsync();
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: departments,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    postSubmitResumeAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const image = req.files.path;
                const { first_name, last_name, email, phone, consent } = req.body;
                const resume = req.file ? `uploads/${req.file.filename}` : null;
                const data = { first_name, last_name, email, phone, cv_url: resume, consent };
                const result = yield this.usersService.postSubmitResumeAsync(data);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Data added successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    //----------------------------------------------------------------------------------
    postLoginAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { username, password } = req.body;
                const loggedIn = yield this.usersService.postLoginAsync(username, password);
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
                    message: 'Logged in successfully.',
                });
            }
            catch (error) {
                res.status(401).json({
                    isSuccess: false,
                    error: "Invalid Credentials",
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    //----------------------------------------------------------------------------------
    getPagesAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const allPages = yield this.usersService.getPagesAsync();
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: allPages,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    getPageTypesAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page = req.query.page;
                const pageTypes = yield this.usersService.getPageTypesAsync(page);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: pageTypes,
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
    postAddContentAsync(req, res) {
        var _a, _b, _c;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const adminId = user.id;
                const { type, page, title, description, name, event, videoUrl, stats } = req.body;
                let finalImagePath = null;
                const files = req.files;
                // if (req.file) {
                if ((_a = files === null || files === void 0 ? void 0 : files.image) === null || _a === void 0 ? void 0 : _a[0]) {
                    // const imagePath = req.file.path;
                    const imagePath = files.image[0].path;
                    const compressedPath = imagePath.replace(/(\.[\w\d_-]+)$/i, '-compressed.jpeg');
                    yield (0, sharp_1.default)(imagePath)
                        .jpeg({ quality: 70 })
                        .toFile(compressedPath);
                    finalImagePath = compressedPath;
                }
                let finalVideoUrl;
                // if (page === "impact" && type === "downloads" && files?.pdf?.[0]) {
                // // if (page === "impact" && type === "downloads") {
                //   finalVideoUrl = `uploads/${files.pdf[0].filename}`;
                // }
                // else      
                //  finalVideoUrl = req.body.videoUrl;    
                if (page === "impact" && type === "downloads") {
                    // Only use PDF, ignore videoUrl text
                    if ((_b = files === null || files === void 0 ? void 0 : files.pdf) === null || _b === void 0 ? void 0 : _b[0]) {
                        finalVideoUrl = `uploads/${files.pdf[0].filename}`;
                    }
                    else {
                        finalVideoUrl = null; // optional: or handle missing file case
                    }
                }
                else {
                    // Only use videoUrl from form text input, ignore PDF file even if uploaded
                    finalVideoUrl = req.body.videoUrl;
                }
                // const image =  req.file ? `uploads/${req.file.filename}` : null;
                const image = ((_c = files === null || files === void 0 ? void 0 : files.image) === null || _c === void 0 ? void 0 : _c[0]) ? `uploads/${files.image[0].filename}` : null;
                const data = { type, page, imageUrl: finalImagePath, title, description, name, event, videoUrl: finalVideoUrl, stats, adminId };
                const result = yield this.usersService.postAddContentAsync(data);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Data added successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    getAdminContentAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const users = yield this.usersService.getAdminContentAsync();
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    deleteContentAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const id = req.params.id;
                const type = req.params.type;
                let statusEnum;
                (function (statusEnum) {
                    statusEnum["Inactive"] = "0";
                    statusEnum["Active"] = "1";
                    statusEnum["SoftDelete"] = "2";
                })(statusEnum || (statusEnum = {}));
                const status = req.body.status;
                if (!Object.values(statusEnum).includes(status)) {
                    return res.status(400).json({
                        isSuccess: false,
                        error: "Invalid status value",
                    });
                }
                const users = yield this.usersService.deleteContentAsync(type, id, status);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    getByIdAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const type = req.params.type;
                const id = req.params.id;
                const users = yield this.usersService.getByIdAsync(type, id);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    editContentAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const adminId = user.id;
                const type = req.params.type;
                const id = req.params.id;
                const image = req.file ? `uploads/${req.file.filename}` : null;
                if (type == "reach" || type == "impact") {
                    const { stats, description } = req.body;
                    const data = { stats, description };
                    const update = yield this.usersService.editContentAsync(data, type, id);
                }
                else {
                    let { title, description, name, event, imageUrl, videoUrl } = req.body;
                    if (image)
                        imageUrl = image;
                    const data = { title, description, name, event, imageUrl, videoUrl };
                    const update = yield this.usersService.editContentAsync(data, type, id, adminId);
                }
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: "Content updated successfully",
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    postAddPageAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const adminId = user.id;
                const { name } = req.body;
                const slug = toSlug(name);
                let data = { name, slug };
                // console.log(data)
                const result = yield this.usersService.postAddPageAsync(data, adminId);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Page added successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    postAddTypeAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = req.user;
                const adminId = user.id;
                const { name, page_id } = req.body;
                const slug = toSlug(name);
                let data = { name, slug, page_id };
                // console.log(data)
                const result = yield this.usersService.postAddTypeAsync(data, adminId);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Type added successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    getReportAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page_id = req.params.page_id;
                const users = yield this.usersService.getReportAsync(page_id);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    postReportAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page_id = req.params.page_id;
                const { dataArray } = req.body;
                if (dataArray.length === 0) {
                    throw new Error("Data Input Required");
                }
                const parsedDataArray = JSON.parse(dataArray);
                // const reportFile =  req.file ? `uploads/${req.file.filename}` : null;
                const getPageName = yield this.usersRepository.getPageName(page_id);
                const fileName = getPageName[0].slug.split('_').pop();
                const reportFile = req.file ? `uploads/reports/${fileName.toUpperCase()}/${fileName.toUpperCase()}_REPORT.pdf` : null;
                const result = yield this.usersService.postReportAsync(page_id, parsedDataArray, reportFile);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Data added successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    getReportByIdAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page_id = req.params.page_id;
                const users = yield this.usersService.getReportByIdAsync(page_id);
                return res.status(200).json({
                    // isSuccess: true,
                    // error: "",
                    data: users,
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    updateReportAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const page_id = req.params.page_id;
                const dataArray = req.body.dataArray;
                if (dataArray.length === 0) {
                    throw new Error("Data Input Required");
                }
                const parsedDataArray = typeof dataArray === 'string' ? JSON.parse(dataArray) : dataArray;
                const getPageName = yield this.usersRepository.getPageName(page_id);
                const fileName = getPageName[0].slug.split('_').pop();
                const reportFile = req.file ? `uploads/reports/${fileName.toUpperCase()}/${fileName.toUpperCase()}_REPORT.pdf` : null;
                const result = yield this.usersService.updateReportAsync(page_id, parsedDataArray, reportFile);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Data updated successfully.',
                });
            }
            catch (error) {
                // this.appException.handleException(error, res);
                res.status(400).json({
                    error: 400,
                    isSuccess: false,
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    deleteReportAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const id = req.params.id;
                const users = yield this.usersService.deleteReportAsync(id);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Data deleted successfully.'
                });
            }
            catch (error) {
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    updatePasswordAsync(req, res) {
        var _a;
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
                const { oldPassword, newPassword } = req.body;
                const changedPasssword = yield this.usersService.updatePasswordAsync(userId, oldPassword, newPassword);
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    message: 'Password updated successfully.',
                });
            }
            catch (error) {
                res.status(401).json({
                    isSuccess: false,
                    error: "Invalid Credentials",
                    message: error.message || 'Something went wrong.',
                });
            }
        });
    }
    getAdminContactInfoAsync(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const users = yield this.usersService.getAdminContactInfoAsync();
                return res.status(200).json({
                    isSuccess: true,
                    error: "",
                    data: users,
                });
            }
            catch (error) {
                res.status(404).json({
                    error: 404,
                    isSuccess: false,
                    message: error.message || 'Data Not Found.',
                });
            }
        });
    }
    student_login(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                this.usersService.validateStudentLogin().then((data) => {
                    res.status(200).send(data);
                });
            }
            catch (error) {
                this.appException.handleException(error, res);
            }
        });
    }
};
__decorate([
    (0, awilix_express_1.route)("/content/list")
    // @before([verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
    ,
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getAllAsync", null);
__decorate([
    (0, awilix_express_1.route)("/reach"),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getReachAsync", null);
__decorate([
    (0, awilix_express_1.route)("/impact"),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getImpactAsync", null);
__decorate([
    (0, awilix_express_1.route)("/contact"),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postContactAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-department"),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getDepartmentIdAsync", null);
__decorate([
    (0, awilix_express_1.route)("/submit-resume"),
    (0, awilix_express_1.before)([app_1.upload.single("resume")]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postSubmitResumeAsync", null);
__decorate([
    (0, awilix_express_1.route)("/login"),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postLoginAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-pages"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getPagesAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-page-types"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getPageTypesAsync", null);
__decorate([
    (0, awilix_express_1.route)("/add-content")
    // @before([upload.single("image"),verifyAuthorization, new VerifyTokenMiddleware().verifyToken])
    ,
    (0, awilix_express_1.before)([app_1.upload.fields([{ name: "image", maxCount: 1 }, { name: "pdf", maxCount: 1 }]), verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postAddContentAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-content"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getAdminContentAsync", null);
__decorate([
    (0, awilix_express_1.route)("/delete-content/:type/:id"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.PATCH)()
], UsersController.prototype, "deleteContentAsync", null);
__decorate([
    (0, awilix_express_1.route)("/content/:type/:id"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getByIdAsync", null);
__decorate([
    (0, awilix_express_1.route)("/edit-content/:type/:id"),
    (0, awilix_express_1.before)([app_1.upload.single("image"), verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.PATCH)()
], UsersController.prototype, "editContentAsync", null);
__decorate([
    (0, awilix_express_1.route)("/add-page"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postAddPageAsync", null);
__decorate([
    (0, awilix_express_1.route)("/add-type"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postAddTypeAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-report/:page_id"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getReportAsync", null);
__decorate([
    (0, awilix_express_1.route)("/add-report/:page_id"),
    (0, awilix_express_1.before)([app_1.upload.single("reportFile"), verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "postReportAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-report-by-id/:page_id"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getReportByIdAsync", null);
__decorate([
    (0, awilix_express_1.route)("/edit-report/:page_id"),
    (0, awilix_express_1.before)([app_1.upload.single("reportFile"), verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.PUT)()
], UsersController.prototype, "updateReportAsync", null);
__decorate([
    (0, awilix_express_1.route)("/delete-report/:id"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.DELETE)()
], UsersController.prototype, "deleteReportAsync", null);
__decorate([
    (0, awilix_express_1.route)("/change-password"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.POST)()
], UsersController.prototype, "updatePasswordAsync", null);
__decorate([
    (0, awilix_express_1.route)("/get-contact-info"),
    (0, awilix_express_1.before)([verifyAuthorization_1.default, new verifyToken_1.default().verifyToken]),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "getAdminContactInfoAsync", null);
__decorate([
    (0, awilix_express_1.route)("/student_login"),
    (0, awilix_express_1.GET)()
], UsersController.prototype, "student_login", null);
UsersController = __decorate([
    (0, awilix_express_1.route)("/api/users")
], UsersController);
exports.default = UsersController;
