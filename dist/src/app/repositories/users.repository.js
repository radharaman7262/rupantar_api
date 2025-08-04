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
const common_repository_1 = __importDefault(require("./common.repository"));
const enum_1 = require("../services/enum");
require("dotenv/config");
class UserRepository extends common_repository_1.default {
    constructor(database) {
        super(database);
        this.db = database;
    }
    getContent(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const connection = yield this.db.connectMysql();
                // const [pagesResult]: any = await connection.execute(`SELECT DISTINCT(page) FROM content_master`);
                // console.log(pagesResult)
                const [pagesResult] = yield connection.execute(`SELECT slug FROM page_master`);
                // console.log(pagesResult)
                const existingPages = pagesResult.map((row) => row.slug);
                let TodayWinStudentDetailsResponse;
                if (existingPages.includes(page)) {
                    // TodayWinStudentDetailsResponse = ` SELECT types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master WHERE page = ? `;
                    TodayWinStudentDetailsResponse = ` SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl, page_id, section_id, status FROM content_master WHERE page_id = (Select id from page_master where slug = ?) `;
                    const [typesResult] = yield connection.execute(`SELECT DISTINCT(types) FROM content_master WHERE page = ? `, [page]);
                    const existingTypes = typesResult.map((row) => row.types);
                    if (existingTypes.includes(type)) {
                        TodayWinStudentDetailsResponse += ` AND types = ? `;
                        return yield connection
                            .execute(TodayWinStudentDetailsResponse, [page, type])
                            .then((TodayWinStudentDetailsResponse) => {
                            return TodayWinStudentDetailsResponse[0];
                        });
                    }
                    else if (type && !(existingTypes.includes(type))) {
                        throw new Error('No data found for the provided type/page.');
                    }
                }
                else
                    throw new Error('No data found for the provided type/page.');
                return yield connection
                    .execute(TodayWinStudentDetailsResponse, [page])
                    .then((TodayWinStudentDetailsResponse) => {
                    return TodayWinStudentDetailsResponse[0];
                });
            }
            catch (error) {
                throw error;
            }
        });
    }
    getReachContent(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const ReachDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
                const ReachDetails = ` SELECT sm.id as id, sm.stats as stats, sm.description as description, sm.url as url FROM stats_master sm
        JOIN section_master sec ON sm.section_id = sec.id
        JOIN page_master pm ON sec.page_id = pm.id
        WHERE sec.slug = ? AND pm.slug = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(ReachDetails, [type, page])
                        .then((ReachDetails) => {
                        return ReachDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getImpactContent(type, page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const ImpactDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
                const ImpactDetails = `SELECT sm.id as id, sm.stats as stats, sm.description as description, sm.url as url FROM stats_master sm
        JOIN section_master sec ON sm.section_id = sec.id
        JOIN page_master pm ON sec.page_id = pm.id
        WHERE sec.slug = ? AND pm.slug = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(ImpactDetails, [type, page])
                        .then((ImpactDetails) => {
                        return ImpactDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getDepartmentId() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const departmentDetails = `select id,name from department_master`;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(departmentDetails)
                        .then((departmentDetails) => {
                        return departmentDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getDepartmentById(departmentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const departmentByIdDetails = `select * from department_master where id = ${departmentId}`;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(departmentByIdDetails, [departmentId])
                        .then((departmentByIdDetails) => {
                        return departmentByIdDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getPages() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const allPages = `select distinct(page), page_id from content_master`;
                const allPages = ` SELECT DISTINCT pm.slug AS page, pm.id AS page_id
        FROM content_master cm
        JOIN page_master pm ON cm.page_id = pm.id `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(allPages)
                        .then((allPages) => {
                        return allPages[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getPageTypes(page) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const pageTypes = `select distinct(types) from content_master where page = ? `;
                const pageTypes = `SELECT DISTINCT s.slug AS types
        FROM content_master cm
        JOIN section_master s ON cm.section_id = s.id
        JOIN page_master pm ON s.page_id = pm.id
        WHERE pm.slug = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(pageTypes, [page])
                        .then((pageTypes) => {
                        return pageTypes[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postContactForm(full_name, email, phone, message, departmentId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const ContactDetails = `INSERT INTO contact_master (full_name,email,phone,message,departmentId) VALUES (?,?,?,?,?) `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(ContactDetails, [full_name, email, phone, message, departmentId])
                        .then((ContactDetails) => {
                        return ContactDetails;
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postSubmitResume(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { first_name = null, last_name = null, email = null, cv_url, phone = null, consent = null } = data;
                let values;
                let addData;
                addData = `INSERT INTO career_master (first_name, last_name, email, cv_url, phone, consent) VALUES (?,?,?,?,?,?) `;
                values = [first_name, last_name, email, cv_url, phone, consent];
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(addData, values).then((addData) => {
                        return addData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postLoggedIn(fullName, password) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // console.log(fullName,password)
                const loginDetails = `SELECT fullName,password FROM usermaster WHERE fullName = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(loginDetails, [fullName]).then((loginDetails) => {
                        return loginDetails;
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postAddContent(data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { type = null, page = null, imageUrl = null, title = null, description = null, name = null, event = null, videoUrl = null, stats = null, adminId = null } = data;
                let values;
                let addData;
                if (enum_1.statsArray.includes(type)) {
                    // if(type == 'reach' || type == 'impact'){
                    // addData = `INSERT INTO stats_master (types, page, stats, description) VALUES (?,?,?,?) `;
                    addData = `INSERT INTO stats_master (types, page, stats, description, section_id, page_id)
          SELECT ?, ?, ?, ?, sm.id, sm.page_id FROM section_master sm
          WHERE sm.slug = ? AND sm.page_id = ( SELECT id FROM page_master WHERE slug = ? )`;
                    values = [type, page, stats, description, type, page];
                }
                else {
                    // addData = `INSERT INTO content_master (types, page, name, event, title, description, imageUrl, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,?,?,1,1) `;
                    addData = `INSERT INTO content_master (
          types, page, name, event, title, description, imageUrl, videoUrl, createdBy, updatedBy, section_id, page_id )
          SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, sm.id, sm.page_id
          FROM section_master sm
          JOIN page_master pm ON sm.page_id = pm.id
          WHERE sm.slug = ? AND pm.slug = ?`;
                    values = [type, page, name, event, title, description, imageUrl, videoUrl, adminId, adminId, type, page];
                }
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(addData, values).then((addData) => {
                        return addData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    // async postAddContent(data: any): Promise<any> {
    //   try {
    //     const {type, page, imageUrl, title, description, name, event, videoUrl,stats} = data;
    //     let values;
    //     let addData;
    //     switch (data.page) {
    //       case 'home':
    //         switch (data.type) {
    //           case 'carousel':
    //           case 'initiative':
    //             addData = `INSERT INTO content_master (types, page, imageUrl, title, description, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, imageUrl, title, description]
    //             break;
    //           case 'about':
    //             addData = `INSERT INTO content_master (types, page, title, description, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, title, description, videoUrl]              
    //             break;
    //           // case 'initiative':
    //           //   addData = `INSERT INTO content_master (types, page, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //           //   values = [type, page, title, description, imageUrl]              
    //           //   break;
    //           case 'reach':
    //             addData = `INSERT INTO stats_master (types, stats, description) VALUES (?,?,?) `;
    //             values = [type, stats, description]     
    //             break;
    //           case 'woa':
    //             addData = `INSERT INTO content_master (types, page, name, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,1,1) `;
    //             values = [type, page, name, title, description, imageUrl]                
    //             break;
    //           case 'lar':
    //             addData = `INSERT INTO content_master (types, page, event, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,1,1) `;
    //             values = [type, page, event, title, description, imageUrl]                
    //             break;
    //           default:
    //             break;
    //         }
    //         break;       
    //       case 'about':
    //         switch (data.type) {
    //           case 'carousel':
    //             addData = `INSERT INTO content_master (types, page, imageUrl, title, description, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, imageUrl, title, description]
    //             break;
    //           case 'roots':
    //           case 'how_we_work':
    //             addData = `INSERT INTO content_master (types, page, title, description, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, title, description, videoUrl]              
    //             break;
    //           // case 'mission':
    //           //   addData = `INSERT INTO content_master (types, page, title, description, createdBy,updatedBy) VALUES (?,?,?,?,1,1) `;
    //           //   values = [type, page, title, description]              
    //           //   break;
    //           case 'mission':
    //           case 'five_bold_goals':
    //             addData = `INSERT INTO content_master (types, page, title, description, createdBy,updatedBy) VALUES (?,?,?,?,1,1) `;
    //             values = [type, page, title, description]     
    //             break;
    //           // case 'how_we_work':
    //           //   addData = `INSERT INTO content_master (types, page, title, description, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //           //   values = [type, page, title, description, videoUrl]                
    //           //   break;
    //           case 'woa':
    //             addData = `INSERT INTO content_master (types, page, name, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,1,1) `;
    //             values = [type, page, name, title, description, imageUrl]                
    //             break;
    //           default:
    //             break;
    //         }
    //         break;      
    //       case 'impact':
    //         switch (data.type) {
    //           case 'carousel':
    //             addData = `INSERT INTO content_master (types, page, imageUrl, title, description, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, imageUrl, title, description]
    //             break;
    //           // case 'reach':
    //           //   addData = `INSERT INTO stats_master (types, stats, description) VALUES (?,?,?) `;
    //           //   values = [type, stats, description]              
    //           //   break;
    //           case 'reach':
    //           case 'impact':
    //             addData = `INSERT INTO stats_master (types, stats, description) VALUES (?,?,?) `;
    //             values = [type, stats, description]               
    //             break;
    //           case 'how_we_measure_impact':
    //             addData = `INSERT INTO content_master (types, page, title, description, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,1,1) `;
    //             values = [type, page, title, description, videoUrl]     
    //             break;
    //           case 'woa':
    //             addData = `INSERT INTO content_master (types, page, name, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,1,1) `;
    //             values = [type, page, name, title, description, imageUrl]                
    //             break;
    //           case 'impact_blogs':
    //             addData = `INSERT INTO content_master (types, page, event, title, description, imageUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,1,1) `;
    //             values = [type, page, event, title, description, imageUrl]                
    //             break;
    //           default:
    //             break;
    //         }
    //         break;
    //       default:
    //         break;
    //     }
    //     return this.db.connectMysql().then(async (connection) => {
    //       return connection.execute(addData,values).then((addData) => {
    //         return addData[0]
    //       });
    //     });
    //   } catch (error) {
    //     throw error;
    //   }
    // }
    getAdminContent() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // const adminData = `SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master order by page`;
                const adminData = ` SELECT cm.id,cm.types AS type,cm.page,cm.imageUrl,cm.title,cm.description,cm.event,cm.name,cm.videoUrl,cm.section_id,
        cm.page_id,sm.name AS section_name,pm.name AS page_name FROM content_master cm
        LEFT JOIN section_master sm ON cm.section_id = sm.id
        LEFT JOIN page_master pm ON cm.page_id = pm.id
        ORDER BY cm.page `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(adminData)
                        .then((adminData) => {
                        return adminData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
            // try {
            //    let TodayWinStudentDetails=null;
            //   if(page === 'home' && (type === 'carousel' || type === 'initiative' || type === 'woa' || type === 'lar' || type === 'about') )
            //     TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
            //   else if(page === 'about' && (type === 'carousel' || type === 'roots' || type === 'mission' || type === 'five_bold_goals' || type === 'how_we_work' || type === 'woa'  ) )
            //     TodayWinStudentDetails = `select imageUrl,title,description,name,videoUrl from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
            //   else if(page === 'impact' && (type === 'carousel' || type === 'how_we_measure_impact' || type === 'woa' || type === 'impact_blogs') )
            //     TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master cm  where cm.types = '${type}' AND cm.page = '${page}' `;
            //   else if(page === undefined && type === undefined)
            //     TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master `;
            //   else if((page === 'home' || page === 'about' || page === 'impact') && type === undefined)
            //     TodayWinStudentDetails = `select imageUrl,title,description,event,name,videoUrl from content_master cm  where cm.page = '${page}' `;
            //   else if ((page === 'home' || page === 'impact') && type === 'reach') 
            //     TodayWinStudentDetails = `select stats,description from stats_master cm WHERE cm.types = '${type}' `;
            //   else if (page === 'impact' && type === 'impact') 
            //     TodayWinStudentDetails = `select stats,description from stats_master cm WHERE cm.types = '${type}' `;
            //   else {
            //   throw new Error('No data found for the provided type/page.');
            // }
            //   return this.db.connectMysql().then(async (connection) => {
            //     return connection
            //       .execute(TodayWinStudentDetails)
            //       .then((TodayWinStudentDetailsResponse) => {
            //         return TodayWinStudentDetailsResponse[0];
            //       });
            //   });
            // } catch (error) {
            //   throw error;
            // }
        });
    }
    deleteAdminContent(type, id, status) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let deleteById;
                if (enum_1.statsArray.includes(type)) {
                    // if (type === "reach" || type === "impact") {
                    deleteById = `UPDATE stats_master SET status = ? WHERE id = ? `;
                }
                else {
                    deleteById = `UPDATE content_master SET status = ? WHERE id = ? `;
                }
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(deleteById, [status, id])
                        .then((deleteById) => {
                        return deleteById[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getById(type, id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let getByIdDetails = null;
                if (enum_1.statsArray.includes(type)) {
                    //  if (type === "reach" || type === "impact") {
                    // getByIdDetails = `SELECT id, types, stats, description from stats_master WHERE types = ? AND id = ? `;
                    getByIdDetails = `SELECT sm.id,sm.types,sm.stats,sm.description,sm.section_id,sm.page_id,sm.page
            FROM stats_master sm
            JOIN section_master sec ON sm.section_id = sec.id
            JOIN page_master pm ON sm.page_id = pm.id
            WHERE sm.types = '? AND sm.id = ? `;
                }
                else {
                    getByIdDetails = `SELECT cm.id,cm.types,cm.title,cm.description,cm.name,cm.event,cm.imageUrl,cm.videoUrl,cm.section_id,cm.page_id,
              cm.page,cm.types FROM content_master cm
            JOIN section_master sm ON cm.section_id = sm.id
            JOIN page_master pm ON cm.page_id = pm.id
            WHERE cm.types = ? AND cm.id = ? `;
                }
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(getByIdDetails, [type, id])
                        .then((getByIdDetails) => {
                        return getByIdDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    editContent(data, type, id, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let query = '';
                let values = [];
                if (enum_1.statsArray.includes(type)) {
                    // if (type === 'reach' || type === 'impact') {
                    query = `UPDATE stats_master SET stats = ?, description = ? WHERE section_id = (SELECT id FROM section_master WHERE slug = ?) AND id = ?`;
                    values = [data.stats, data.description, type, id];
                }
                else {
                    query = `UPDATE content_master SET title = ?, description = ?, name = ?, event = ?, imageUrl = ?, videoUrl = ?,  createdBy = ?, updatedBy = ? WHERE types = ? AND id = ?`;
                    values = [data.title, data.description, data.name, data.event, data.imageUrl, data.videoUrl, adminId, adminId, type, id];
                }
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    const [result] = yield connection.execute(query, values);
                    return result;
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postAddPage(data, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name, slug } = data;
                let values;
                let addData;
                values = [name, slug, adminId, adminId];
                addData = `INSERT INTO page_master (name, slug, createdBy, updatedBy) VALUES (?,?,?,?) `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(addData, values).then((addData) => {
                        return addData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    postAddType(data, adminId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name, slug, page_id } = data;
                let values;
                let addData;
                addData = `INSERT INTO section_master (page_id, name, slug, createdBy, updatedBy) VALUES (?,?,?,?,?) `;
                values = [page_id, name, slug, adminId, adminId];
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(addData, [data.page_id, data.name, data.slug]).then((addData) => {
                        return addData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getReport(page_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let report = `SELECT page_id, id, types, stats, description, url from stats_master WHERE page_id = ? AND types = "impact" `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(report, [page_id])
                        .then((report) => {
                        return report[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getPageName(page_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let query = `SELECT distinct(pm.slug) FROM section_master sm JOIN page_master pm ON sm.page_id = pm.id WHERE sm.page_id = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(query, [page_id])
                        .then((query) => {
                        return query[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    // async postReport(page_id: string, stats: string, description: string): Promise<any> {
    postReport(page_id, dataArray, reportFile) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const insertReportData = dataArray.map((item) => {
                    if (!item.stats || !item.description) {
                        throw new Error("Input Required.");
                    }
                    const query = `INSERT INTO stats_master (stats, description, page_id, url, types) VALUES (?, ?, ?, ?, 'impact')`;
                    const values = [item.stats, item.description, page_id, reportFile];
                    return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                        return connection
                            .execute(query, values)
                            .then((query) => {
                            return query[0];
                            // const [result] = await connection.execute(query, values);
                            // return result;
                        });
                    }));
                });
                // let report = `INSERT INTO stats_master (stats,description,page_id,types) VALUES (?,?,?,"impact") `;
                // return this.db.connectMysql().then(async (connection) => {
                //   return connection
                //   .execute(report,[stats,description,page_id])
                //   .then((report) => {
                //       return report[0];
                //     });
                //   });
            }
            catch (error) {
                throw error;
            }
        });
    }
    getReportById(page_id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let getByIdDetails = null;
                getByIdDetails = `SELECT id, stats, description, url, page_id from stats_master WHERE page_id = ? and types = 'impact' `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(getByIdDetails, [page_id])
                        .then((getByIdDetails) => {
                        return getByIdDetails[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    updateReport(page_id, dataArray, reportFile) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const updateReportData = dataArray.map((item) => {
                    if (!item.stats || !item.description) {
                        throw new Error("Input Required.");
                    }
                    const query = `UPDATE stats_master SET stats = ?, description = ?, url = ? WHERE id = ? AND page_id = ? AND types = 'impact'`;
                    const values = [item.stats, item.description, reportFile, item.id, page_id];
                    return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                        return connection
                            .execute(query, values)
                            .then((query) => {
                            return query[0];
                            // const [result] = await connection.execute(query, values);
                            // return result;
                        });
                    }));
                });
                // return this.db.connectMysql().then(async (connection) => {
                //   const [result] = await connection.execute(query, values);
                //   // console.log(result)
                //   return result;
                // });
                // });
            }
            catch (error) {
                throw error;
            }
        });
    }
    deleteReport(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                let deleteById;
                deleteById = `UPDATE stats_master SET status = 2 WHERE id = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(deleteById, [id])
                        .then((deleteById) => {
                        return deleteById[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getUserById(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const query = `SELECT id, password FROM usermaster WHERE id = ? `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(query, [userId]).then((query) => {
                        return query[0][0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    updatePassword(userId, hashedPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const query = `UPDATE usermaster SET password = ? WHERE id = ?`;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection.execute(query, [hashedPassword, userId]).then((query) => {
                        return query[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
    getAdminContactInfo() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const adminData = `SELECT cm.email, cm.full_name, cm.phone, cm.message, dm.name from contact_master cm JOIN department_master dm on cm.departmentId = dm.id `;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(adminData)
                        .then((adminData) => {
                        return adminData[0];
                    });
                }));
            }
            catch (error) {
                throw error;
            }
        });
    }
}
exports.default = UserRepository;
