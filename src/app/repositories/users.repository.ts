/** @format */

import { clearGlobalAppDefaultCred } from "firebase-admin/lib/app/credential-factory";
import UsersModel from "../models/users.model";
import CommonRepository from "./common.repository";
import { page, statsArray } from "../services/enum";
import { ziiei_blogs_casestudy } from "../services/enum";
import "dotenv/config";
import fs from "fs";
import path from "path";
import { error } from "console";
import { NOTFOUND } from "dns";
import { create } from "domain";
export default class UserRepository extends CommonRepository<UsersModel> {
  public db: any;
  constructor(database) {
    super(database);
    this.db = database;
  }

  async getContent(type: string, page: string): Promise<any> {
    try {
      //const test = 1;
      const connection = await this.db.connectMysql();
      // const [pagesResult]: any = await connection.execute(`SELECT DISTINCT(page) FROM content_master`);
      // console.log(pagesResult)
      const [pagesResult]: any = await connection.execute(
        `SELECT slug FROM page_master`,
      );
      // console.log(pagesResult)
      const existingPages = pagesResult.map((row: any) => row.slug);

      let TodayWinStudentDetailsResponse;

      if (existingPages.includes(page)) {
        // TodayWinStudentDetailsResponse = ` SELECT types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master WHERE page = ? `;
        TodayWinStudentDetailsResponse = ` SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl, page_id, section_id, status FROM content_master WHERE page_id = (Select id from page_master where slug = ?) AND status = 1 `;

        const [typesResult]: any = await connection.execute(
          `SELECT DISTINCT(types) FROM content_master WHERE page = ? `,
          [page],
        );
        const existingTypes = typesResult.map((row: any) => row.types);

        if (existingTypes.includes(type)) {
          if (page === "initiatives_ziiei" && type === "related_blogs") {
            const [contentData]: any = await connection.execute(
              TodayWinStudentDetailsResponse + ` AND types = ?`,
              [page, type],
            );
            const newData = contentData.map((item: any) => {
              const match = ziiei_blogs_casestudy.find(
                (entry) => entry.related_blogs === item.id,
              );

              return {
                ...item,
                page_called: match?.page_called ?? null,
              };
            });
            return newData;
          }

          TodayWinStudentDetailsResponse += ` AND types = ? `;
          return await connection
            .execute(TodayWinStudentDetailsResponse, [page, type])
            .then((TodayWinStudentDetailsResponse) => {
              return TodayWinStudentDetailsResponse[0];
            });
        } else if (type && !existingTypes.includes(type)) {
          throw new Error("No data found for the provided type/page.");
        }
      } else throw new Error("No data found for the provided type/page.");

      return await connection
        .execute(TodayWinStudentDetailsResponse, [page])
        .then((TodayWinStudentDetailsResponse) => {
          return TodayWinStudentDetailsResponse[0];
        });
    } catch (error) {
      throw error;
    }
  }

  async getReachContent(type: string, page: string): Promise<any> {
    try {
      // const ReachDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
      const ReachDetails = ` SELECT sm.id as id, sm.stats as stats, sm.description as description, sm.url as url FROM stats_master sm
        JOIN section_master sec ON sm.section_id = sec.id
        JOIN page_master pm ON sec.page_id = pm.id
        WHERE sec.slug = ? AND pm.slug = ? AND status = 1 `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ReachDetails, [type, page])
          .then((ReachDetails) => {
            return ReachDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async getImpactContent(type: string, page: string): Promise<any> {
    try {
      // const ImpactDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
      const ImpactDetails = `SELECT sm.id as id, sm.stats as stats, sm.description as description, sm.url as url FROM stats_master sm
        JOIN section_master sec ON sm.section_id = sec.id
        JOIN page_master pm ON sec.page_id = pm.id
        WHERE sec.slug = ? AND pm.slug = ? AND status = 1 `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ImpactDetails, [type, page])
          .then((ImpactDetails) => {
            return ImpactDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async getDepartmentId(): Promise<any> {
    try {
      const departmentDetails = `select id,name from department_master`;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(departmentDetails)
          .then((departmentDetails) => {
            return departmentDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async getDepartmentById(departmentId: any): Promise<any> {
    try {
      const departmentByIdDetails = `select * from department_master where id = ${departmentId}`;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(departmentByIdDetails, [departmentId])
          .then((departmentByIdDetails) => {
            return departmentByIdDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async getPages(): Promise<any> {
    try {
      // const allPages = `select distinct(page), page_id from content_master`;
      const allPages = ` SELECT DISTINCT pm.slug, pm.id AS page_id, pm.name AS page
        FROM content_master cm
        right JOIN page_master pm ON cm.page_id = pm.id `;
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(allPages).then((allPages) => {
          return allPages[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }
  async getPageTypes(page: string): Promise<any> {
    try {
      // const pageTypes = `select distinct(types) from content_master where page = ? `;
      const pageTypes = `SELECT DISTINCT s.slug AS types, s.id AS section_id
        FROM content_master cm
        JOIN section_master s ON cm.section_id = s.id
        JOIN page_master pm ON s.page_id = pm.id
        WHERE pm.slug = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(pageTypes, [page]).then((pageTypes) => {
          return pageTypes[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }
  async postContactForm(
    full_name: string,
    email: string,
    phone: string,
    message: string,
    departmentId: any,
  ): Promise<any> {
    try {
      const ContactDetails = `INSERT INTO contact_master (full_name,email,phone,message,departmentId) VALUES (?,?,?,?,?) `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ContactDetails, [
            full_name,
            email,
            phone,
            message,
            departmentId,
          ])
          .then((ContactDetails) => {
            return ContactDetails;
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async postSubmitResume(data: any): Promise<any> {
    try {
      const {
        first_name = null,
        last_name = null,
        email = null,
        cv_url,
        phone = null,
        consent = null,
      } = data;
      let values;
      let addData;

      addData = `INSERT INTO career_master (first_name, last_name, email, cv_url, phone, consent) VALUES (?,?,?,?,?,?) `;
      values = [first_name, last_name, email, cv_url, phone, consent];

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(addData, values).then((addData) => {
          return addData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async postLoggedIn(fullName: string, password: string): Promise<any> {
    try {
      // console.log(fullName,password)
      const loginDetails = `SELECT id,fullName,password,roleId FROM usermaster WHERE fullName = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(loginDetails, [fullName])
          .then((loginDetails) => {
            return loginDetails;
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async postAddContent(data: any): Promise<any> {
    try {
      const {
        type = null,
        page = null,
        imageUrl = null,
        title = null,
        description = null,
        name = null,
        event = null,
        videoUrl = null,
        stats = null,
        adminId = null,
      } = data;
      let values;
      let addData;
      if (statsArray.includes(type)) {
        // if(type == 'reach' || type == 'impact'){
        // addData = `INSERT INTO stats_master (types, page, stats, description) VALUES (?,?,?,?) `;
        addData = `INSERT INTO stats_master (types, page, stats, description, section_id, page_id)
          SELECT ?, ?, ?, ?, sm.id, sm.page_id FROM section_master sm
          WHERE sm.slug = ? AND sm.page_id = ( SELECT id FROM page_master WHERE slug = ? )`;
        values = [type, page, stats, description, type, page];
      } else {
        // addData = `INSERT INTO content_master (types, page, name, event, title, description, imageUrl, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,?,?,1,1) `;
        addData = `INSERT INTO content_master (
          types, page, name, event, title, description, imageUrl, videoUrl, createdBy, updatedBy, section_id, page_id )
          SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, sm.id, sm.page_id
          FROM section_master sm
          JOIN page_master pm ON sm.page_id = pm.id
          WHERE sm.slug = ? AND pm.slug = ?`;
        values = [
          type,
          page,
          name,
          event,
          title,
          description,
          imageUrl,
          videoUrl,
          adminId,
          adminId,
          type,
          page,
        ];
      }

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(addData, values).then((addData) => {
          return addData[0];
        });
      });
    } catch (error) {
      throw error;
    }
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

  async getAdminContent(): Promise<any> {
    try {
      // const adminData = `SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master order by page`;
      const adminData = `SELECT cm.id,sm.name AS type,pm.name as name,cm.status,cm.imageUrl,cm.title,cm.description,cm.event,cm.name,cm.videoUrl,
        cm.section_id, cm.page_id,sm.name AS section_name,pm.name AS page_name FROM content_master cm
        LEFT JOIN section_master sm ON cm.section_id = sm.id
        LEFT JOIN page_master pm ON cm.page_id = pm.id
		    WHERE cm.status IN (0, 1)
       ORDER BY pm.name`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(adminData).then((adminData) => {
          return adminData[0];
        });
      });
    } catch (error) {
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
  }

  async getAdminContentByPage(page_id): Promise<any> {
    try {
      // const adminData = `SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master order by page`;
      const adminData = `SELECT cm.id,sm.name AS type,pm.name as name,cm.status,cm.imageUrl,cm.title,cm.description,cm.event,cm.name,cm.videoUrl,
        cm.section_id, cm.page_id,sm.name AS section_name,pm.name AS page_name, pm.slug as page_slug , cm.alt_img FROM content_master cm
        inner JOIN section_master sm ON cm.section_id = sm.id
        inner JOIN page_master pm ON cm.page_id = pm.id
		    WHERE cm.status IN (0, 1) and    cm.page_id = ?
       ORDER BY pm.name`;
      const values = [page_id];

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(adminData, values).then((adminData) => {
          return adminData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }
  async deleteAdminContent(
    type: string,
    id: string,
    status: string,
  ): Promise<any> {
    try {
      let deleteById;
      if (statsArray.includes(type)) {
        // if (type === "reach" || type === "impact") {
        deleteById = `UPDATE stats_master SET status = ? WHERE id = ? `;
      } else {
        deleteById = `UPDATE content_master SET status = ? WHERE id = ? `;
      }

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(deleteById, [status, id])
          .then((deleteById) => {
            return deleteById[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async getById(type: string, id: string): Promise<any> {
    try {
      let getByIdDetails = null;
      if (statsArray.includes(type)) {
        //  if (type === "reach" || type === "impact") {
        // getByIdDetails = `SELECT id, types, stats, description from stats_master WHERE types = ? AND id = ? `;
        getByIdDetails = `SELECT sm.id,sm.types,sm.stats,sm.description,sm.section_id,sm.page_id,sm.page
            FROM stats_master sm
            JOIN section_master sec ON sm.section_id = sec.id
            JOIN page_master pm ON sm.page_id = pm.id
            WHERE sm.types = '? AND sm.id = ? `;
      } else {
        getByIdDetails = `SELECT cm.id,cm.types,cm.title,cm.description,cm.name,cm.event,cm.imageUrl,cm.videoUrl,cm.section_id,cm.page_id,
              cm.page,cm.types FROM content_master cm
            JOIN section_master sm ON cm.section_id = sm.id
            JOIN page_master pm ON cm.page_id = pm.id
            WHERE cm.types = ? AND cm.id = ? `;
      }

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(getByIdDetails, [type, id])
          .then((getByIdDetails) => {
            return getByIdDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async editContentWithoutImage(
    data: any,
    type: string,
    id: string,
    adminId: number,
  ): Promise<any> {
    try {
      let query = "";
      let values: any[] = [];

      if (statsArray.includes(type)) {
        // if (type === 'reach' || type === 'impact') {
        query = `UPDATE stats_master SET stats = ?, description = ? WHERE section_id = (SELECT id FROM section_master WHERE slug = ?) AND id = ?`;
        values = [data.stats, data.description, type, id];
      } else {
        query = `UPDATE content_master SET title = ?, description = ?, name = ?, event = ?, videoUrl = ?, alt_img = ?, createdBy = ?, updatedBy = ? WHERE id = ?`;
        // values = [data.title, data.description, data.name, data.event, data.imageUrl, data.videoUrl, adminId, adminId, type, id];
        values = [
          data.title ?? null,
          data.description ?? null,
          data.name ?? null,
          data.event ?? null,
          data.videoUrl ?? null,
          data.alt_img ?? null,
          adminId,
          adminId,

          id,
        ];
      }

      return this.db.connectMysql().then(async (connection) => {
        const [result] = await connection.execute(query, values);
        return result;
      });
    } catch (error) {
      throw error;
    }
  }
  async editContent(
    data: any,
    type: string,
    id: string,
    adminId: number,
  ): Promise<any> {
    try {
      let query = "";
      let values: any[] = [];

      if (statsArray.includes(type)) {
        // if (type === 'reach' || type === 'impact') {
        // console.log(data.stats, data.description, type, id);
        query = `UPDATE stats_master SET stats = ?, description = ? WHERE id = ?`;
        values = [data.stats, data.description, id];
      } else {
        query = `UPDATE content_master SET title = ?, description = ?, name = ?, event = ?, imageUrl = ?, videoUrl = ?, alt_img = ?, createdBy = ?, updatedBy = ? WHERE id = ?`;
        // values = [data.title, data.description, data.name, data.event, data.imageUrl, data.videoUrl, adminId, adminId, type, id];
        values = [
          data.title ?? null,
          data.description ?? null,
          data.name ?? null,
          data.event ?? null,
          data.imageUrl ?? null,
          data.videoUrl ?? null,
          data.alt_img ?? null,
          adminId,
          adminId,

          id,
        ];
      }

      return this.db.connectMysql().then(async (connection) => {
        const [result] = await connection.execute(query, values);
        return result;
      });
    } catch (error) {
      throw error;
    }
  }

  async postAddPage(data: any, adminId: number): Promise<any> {
    try {
      const { name, slug } = data;
      let values;
      let addData;

      values = [name, slug, adminId, adminId];
      addData = `INSERT INTO page_master (name, slug, createdBy, updatedBy) VALUES (?,?,?,?) `;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(addData, values).then((addData) => {
          return addData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async postAddType(data: any, adminId: number): Promise<any> {
    try {
      const { name, slug, page_id } = data;
      let values;
      let addData;

      addData = `INSERT INTO section_master (page_id, name, slug, createdBy, updatedBy) VALUES (?,?,?,?,?) `;
      values = [page_id, name, slug, adminId, adminId];

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(addData, [data.page_id, data.name, data.slug])
          .then((addData) => {
            return addData[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async getAllReports(): Promise<any> {
    try {
      let report = `SELECT page_id, id, types, status, stats, description, url from stats_master WHERE types = "impact" AND url != 'NULL' AND status = 1 ORDER BY page_id`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(report).then((report) => {
          return report[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }
  async getReport(page_id: string): Promise<any> {
    try {
      let report = `SELECT page_id, id, types, status, stats, description, url from stats_master WHERE page_id = ? AND types = "impact" AND status = 1`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(report, [page_id]).then((report) => {
          return report[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }
  async getPageName(page_id: string): Promise<any> {
    try {
      let query = `SELECT distinct(pm.slug) FROM section_master sm JOIN page_master pm ON sm.page_id = pm.id WHERE sm.page_id = ? `;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(query, [page_id]).then((query) => {
          return query[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  // async postReport(page_id: string, stats: string, description: string): Promise<any> {
  async postReport(
    page_id: string,
    dataArray: any,
    reportFile: any,
  ): Promise<any> {
    try {
      const insertReportData = dataArray.map((item) => {
        if (!item.stats || !item.description) {
          throw new Error("Input Required.");
        }
        const query = `INSERT INTO stats_master (stats, description, page_id, url, types, status) VALUES (?, ?, ?, ?, 'impact', 1)`;
        const values = [item.stats, item.description, page_id, reportFile];

        return this.db.connectMysql().then(async (connection) => {
          return connection.execute(query, values).then((query) => {
            return query[0];
            // const [result] = await connection.execute(query, values);
            // return result;
          });
        });
      });

      // let report = `INSERT INTO stats_master (stats,description,page_id,types) VALUES (?,?,?,"impact") `;

      // return this.db.connectMysql().then(async (connection) => {
      //   return connection
      //   .execute(report,[stats,description,page_id])
      //   .then((report) => {
      //       return report[0];
      //     });
      //   });
    } catch (error) {
      throw error;
    }
  }

  async getReportById(page_id: string): Promise<any> {
    try {
      let getByIdDetails = null;

      getByIdDetails = `SELECT id, stats, description, url, page_id from stats_master WHERE page_id = ? and types = 'impact' and status = 1`;

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(getByIdDetails, [page_id])
          .then((getByIdDetails) => {
            return getByIdDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async updateReport(
    page_id: string,
    dataArray: any,
    reportFile: any,
  ): Promise<any> {
    try {
      const updateReportData = dataArray.map((item) => {
        if (!item.stats || !item.description) {
          throw new Error("Input Required.");
        }
        const query = `UPDATE stats_master SET stats = ?, description = ?, url = ? WHERE id = ? AND page_id = ? `;
        const values = [
          item.stats,
          item.description,
          reportFile,
          item.id,
          page_id,
        ];

        return this.db.connectMysql().then(async (connection) => {
          return connection.execute(query, values).then((query) => {
            return query[0];
            // const [result] = await connection.execute(query, values);
            // return result;
          });
        });
      });

      // return this.db.connectMysql().then(async (connection) => {
      //   const [result] = await connection.execute(query, values);
      //   // console.log(result)
      //   return result;
      // });
      // });
    } catch (error) {
      throw error;
    }
  }

  async deleteReport(id: string): Promise<any> {
    try {
      let deleteById;

      deleteById = `UPDATE stats_master SET status = 2 WHERE id = ? `;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(deleteById, [id]).then((deleteById) => {
          return deleteById[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getUserById(userId: number): Promise<any> {
    try {
      const query = `SELECT id, password FROM usermaster WHERE id = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(query, [userId]).then((query) => {
          return query[0][0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async updatePassword(userId: number, hashedPassword: string): Promise<void> {
    try {
      const query = `UPDATE usermaster SET password = ? WHERE id = ?`;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(query, [hashedPassword, userId])
          .then((query) => {
            return query[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async getAdminContactInfo(): Promise<any> {
    try {
      const adminData = `SELECT cm.email, cm.full_name, cm.phone, cm.message, dm.name from contact_master cm JOIN department_master dm on cm.departmentId = dm.id `;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(adminData).then((adminData) => {
          return adminData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getHeadersContent(): Promise<any> {
    try {
      const headerData = `SELECT hm.id, hm.name, hm.slug, hm.parentId FROM page_master hm where hm.isHeader = 1 ORDER BY hm.headerpriority asc;`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(headerData).then((headerData) => {
          return headerData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async updateHeaderData(dataArray: any): Promise<any> {
    try {
      const updateHeaderData = dataArray.map((item) => {
        if (!item.name || !item.slug || !item.id) {
          throw new Error("Input Required.");
        }
        const query = `UPDATE page_master hm SET hm.name = ?, hm.slug = ? WHERE id = ?`;
        const values = [item.name, item.slug, item.id];

        return this.db.connectMysql().then(async (connection) => {
          return connection.execute(query, values).then((query) => {
            return query[0];
            // const [result] = await connection.execute(query, values);
            // return result;
          });
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getSeoDataByPageId(pageId: any): Promise<any> {
    try {
      const seoByPageIdDetails = `SELECT * FROM page_seo_keyword_mapping psm where psm.page_id = ${pageId}`;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(seoByPageIdDetails, [pageId])
          .then((seoByPageIdDetails) => {
            return seoByPageIdDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async updateSeoData(
    pageId: string,
    title: string,
    description: string,
    keywords: any,
  ): Promise<any> {
    try {
      const pageData = await this.getSeoDataByPageId(pageId);

      const updatedKeywords = keywords.join();

      let query;
      let values;

      if (pageData.length > 0) {
        const seoId = pageData[0].id;

        query = `UPDATE page_seo_keyword_mapping psm SET psm.title = ?, psm.description = ?, psm.keywords = ? WHERE psm.id = ?`;
        values = [title, description, updatedKeywords, seoId];
      } else {
        query = `INSERT INTO page_seo_keyword_mapping (page_id, title, description, keywords, created_by, updated_by) 
        VALUES (?,?,?,?,1,1)`;
        values = [pageId, title, description, updatedKeywords];
      }

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(query, values).then((query) => {
          return query[0];
        });
      });

      //return pageData;
    } catch (error) {
      throw error;
    }
  }

  async getFootersLinkContent(): Promise<any> {
    try {
      const footerData = `SELECT hm.id, hm.name, hm.slug, hm.parentId FROM page_master hm where hm.isFooter = 1 ORDER BY hm.footerPriority asc;`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(footerData).then((footerData) => {
          return footerData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getFootersSocialLinkContent(): Promise<any> {
    try {
      const socialFooterData = `SELECT pl.id, pl.name, ifnull(pl.image,"") image, ifnull(pl.redirectUrl,"") redirectUrl, ifnull(pl.description,"") description FROM project_links pl where pl.status = 1`;

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(socialFooterData).then((socialFooterData) => {
          return socialFooterData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getFootersContent(): Promise<any> {
    try {
      const footerData: Record<string, any> = {};
      const pageLinks = await this.getFootersLinkContent();

      const socialLinks = await this.getFootersSocialLinkContent();

      footerData.pageLinks = pageLinks;
      footerData.socialLinks = socialLinks;

      return footerData;
    } catch (error) {
      throw error;
    }
  }

  //

  async updatSectionData(dataArray: any): Promise<any> {
    try {
      // const updateHeaderData = dataArray.map((item) => {
      //   if (!item.name || !item.id) {
      //     throw new Error("Input Required.");
      //   }

      const query = `UPDATE section_master hm SET hm.name = ?  WHERE id = ?`;
      const values = [dataArray.name, dataArray.id];

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(query, values).then((query) => {
          return query[0];
          // const [result] = await connection.execute(query, values);
          // return result;
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getStatsDataByPageIdbk(page_id): Promise<any> {
    try {
      // const adminData = `SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master order by page`;
      const adminData = `SELECT cm.id,cm.name as name,cm.status,cm.imageUrl,cm.title,cm.description,cm.event,cm.name,cm.videoUrl,
        cm.section_id, cm.page_id,sm.name AS section_name,pm.name AS page_name, pm.slug as page_slug , cm.alt_img FROM content_master cm
        inner JOIN section_master sm ON cm.section_id = sm.id
        inner JOIN page_master pm ON cm.page_id = pm.id
		    WHERE cm.status IN (0, 1) and    cm.page_id = ?
       ORDER BY pm.name`;
      const values = [page_id];

      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(adminData, values).then((adminData) => {
          return adminData[0];
        });
      });
    } catch (error) {
      throw error;
    }
  }

  async getStatsDataByPageId(page_id): Promise<any> {
    try {
      const query = `
      SELECT 
        cm.id,
        sm.name AS type,
        pm.name AS name,
        cm.status,
        cm.url AS imageUrl,
        cm.stats AS title,
        cm.description,
        cm.types AS event,
        '' AS videoUrl,
        cm.section_id,
        cm.page_id,
        sm.name AS section_name,
        pm.name AS page_name,
        pm.slug AS page_slug,
         '' AS alt_img
      FROM stats_master cm
      INNER JOIN section_master sm ON cm.section_id = sm.id
      INNER JOIN page_master pm ON cm.page_id = pm.id
      WHERE cm.status IN (0, 1)
        AND cm.page_id = ?

      UNION ALL

      SELECT 
        cm.id,
        sm.name AS type,
        cm.name AS name,
        cm.status,
        cm.imageUrl,
        cm.title,
        cm.description,
        cm.event,
        cm.videoUrl,
        cm.section_id,
        cm.page_id,
        sm.name AS section_name,
        pm.name AS page_name,
        pm.slug AS page_slug,
        cm.alt_img
      FROM content_master cm
      INNER JOIN section_master sm ON cm.section_id = sm.id
      INNER JOIN page_master pm ON cm.page_id = pm.id
      WHERE cm.status IN (0, 1)
        AND cm.page_id = ?

      ORDER BY page_name;
    `;

      const values = [page_id, page_id];

      const connection = await this.db.connectMysql();
      const [rows] = await connection.execute(query, values);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  async insertPartnerLogo(data: any) {
    const sql = `
    INSERT INTO partner_logo 
      (img_url, alt_img, created_by, updated_by, status)
    VALUES (?, ?, ?, ?, ?)
  `;
    const values = [
      data.img_url,
      data.alt_img,
      data.created_by,
      data.updated_by,
      data.status,
    ];

    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM partner_logo WHERE id = ?",
      [result.insertId],
    );

    return rows[0];
  }

  async updatePartnerLogo(data: any) {
    const sql = `
    UPDATE partner_logo 
    SET img_url = ?, 
        alt_img = ?, 
        updated_by = ?
    WHERE id = ?
  `;
    const values = [data.img_url, data.alt_img, data.updated_by, data.id];

    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, values);

    if (result.affectedRows > 0) {
      const [rows]: any = await conn.execute(
        "SELECT * FROM partner_logo WHERE id = ?",
        [data.id],
      );
      return rows[0];
    } else {
      return null;
    }
  }

  async getPartnerLogo() {
    const conn = await this.db.connectMysql();
    const [rows] = await conn.execute(
      "SELECT * FROM partner_logo WHERE status = 1",
    );
    return rows;
  }

  async insertStats(data: any) {
    const sql = `
      INSERT INTO stats_master (stats, description, status, createdAt, updatedAt)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `;
    const values = [data.stats, data.description, data.status || 1];
    const [result]: any = await this.db.execute(sql, values);

    const [rows]: any = await this.db.execute(
      "SELECT * FROM stats_master WHERE id = ?",
      [result.insertId],
    );
    return rows[0];
  }

  async updateStats(data: any) {
    const sql = `
    UPDATE stats_master 
    SET stats = ?, description = ?, updatedAt = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
    const values = [data.stats, data.description, data.id];

    const conn = await this.db.connectMysql();

    const [result]: any = await conn.execute(sql, values);

    if (result.affectedRows > 0) {
      const [rows]: any = await conn.execute(
        "SELECT * FROM stats_master WHERE id = ?",
        [data.id],
      );
      return rows[0];
    } else {
      return null;
    }
  }

  // Blog Category
  async insertCategory(data: any) {
    const sql = `
      INSERT INTO category_master (name, status, created_by, updated_by)
      VALUES (?, ?, ?, ?)
    `;
    const conn = await this.db.connectMysql();

    const values = [data.name, data.status, data.created_by, data.updated_by];
    const [result]: any = await conn.execute(sql, values);
    return this.findById(result.insertId);
  }

  async findAll() {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(`
      SELECT * FROM category_master WHERE status = 1 ORDER BY id DESC
    `);
    return rows;
  }

  async findById(id: number) {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT * FROM category_master WHERE id = ?`,
      [id],
    );
    return rows[0];
  }

  async updateCategory(data: any) {
    const sql = `
      UPDATE category_master
      SET name = ?, status = ?, updated_by = ?
      WHERE id = ?
    `;
    const conn = await this.db.connectMysql();
    const values = [data.name, data.status, data.updated_by, data.id];
    const [result]: any = await conn.execute(sql, values);
    return result.affectedRows > 0 ? this.findById(data.id) : null;
  }

  async softDeleteCategory(id: number, updated_by: number) {
    const sql = `
      UPDATE category_master
      SET status = 0, updated_by = ?
      WHERE id = ?
    `;
    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, [updated_by, id]);
    return result.affectedRows > 0;
  }

  async findAllCategoryType(module: string) {
    if (!module) module = "BLOGS";
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT * FROM category_type_master WHERE status = 1 AND module = ? ORDER BY id DESC`,
      [module],
    );
    return rows;
  }

  async findCategoryTypeById(id: number) {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT * FROM category_type_master WHERE id = ?`,
      [id],
    );
    return rows[0];
  }

  async getBlogs(filters: any) {
    let sql = `
      SELECT 
        c.name AS category_name,
        ct.name AS category_type_name,
       b.*
      FROM blog_master b
      INNER JOIN category_master c ON b.category_Id = c.id
      INNER JOIN category_type_master ct ON b.category_type_id = ct.id
      WHERE 1=1
    `;

    const params: any[] = [];

    // ---------------------------------
    // OPTIONAL FILTERS
    // ---------------------------------

    if (filters.category_id) {
      sql += ` AND b.category_Id = ?`;
      params.push(filters.category_id);
    }

    if (filters.category_type_id) {
      sql += ` AND b.category_type_id = ?`;
      params.push(filters.category_type_id);
    }

    if (filters.status !== undefined) {
      sql += ` AND b.status = ?`;
      params.push(filters.status);
    }

    if (filters.created_by) {
      sql += ` AND b.created_by = ?`;
      params.push(filters.created_by);
    }

    if (filters.search) {
      sql += ` AND (b.title LIKE ? OR b.description LIKE ?)`;
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    if (filters.min_views) {
      sql += ` AND b.view_count >= ?`;
      params.push(filters.min_views);
    }

    if (filters.max_views) {
      sql += ` AND b.view_count <= ?`;
      params.push(filters.max_views);
    }
    console.log(sql);

    // ---------------------------------
    // SORTING SUPPORT
    // ---------------------------------

    let sortColumn = "b.published_At"; // default
    let sortOrder = "DESC"; // default

    const allowedSort = ["id", "created_At", "view_count"];
    const allowedOrder = ["asc", "desc"];

    if (filters.sort_by && allowedSort.includes(filters.sort_by)) {
      sortColumn = `b.${filters.sort_by}`;
    }

    if (filters.order && allowedOrder.includes(filters.order.toLowerCase())) {
      sortOrder = filters.order.toUpperCase();
    }

    sql += ` ORDER BY ${sortColumn} ${sortOrder}`;

    // ---------------------------------
    // PAGINATION (optional)
    // ---------------------------------

    if (filters.limit) {
      sql += ` LIMIT ?`;
      params.push(Number(filters.limit));
    }

    if (filters.offset) {
      sql += ` OFFSET ?`;
      params.push(Number(filters.offset));
    }
    const conn = await this.db.connectMysql();

    const [rows]: any = await conn.execute(sql, params);
    return rows;
  }

  // blog CRUD operations can be added here

  async slugExists(slug: string, excludeId: number | null = null) {
    let sql = `SELECT id FROM blog_master WHERE slug = ?`;
    let params: any[] = [slug];

    if (excludeId) {
      sql += ` AND id != ?`;
      params.push(excludeId);
    }

    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(sql, params);
    return rows.length > 0;
  }

  // ---------- CREATE ----------
  async createBlog(data: any) {
    if (data.status == 1 || data.status == 3) {
      data.published_At = new Date();
    } else {
      data.published_At = null;
    }

    const sql = `
    INSERT INTO blog_master 
    (category_Id, title, description, slug, view_count, image_url, banner_image_url, status, created_by, updated_by, meta_title, keywords, meta_desription,category_type_id, pdf_url, video_url, alt_img, alt_banner_img, subtitle, quotes_words, author_name, published_At)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const values = [
      data.category_Id,
      data.title,
      data.description,
      data.slug,
      0,
      data.image_url, // <- e.g. /uploads/blog-123.png
      data.banner_image_url ?? null,
      data.status || 1,
      data.created_by,
      data.updated_by ?? null,
      data.meta_title,
      data.keywords,
      data.meta_desription,
      data.category_type_id ?? null,
      data.pdf_url ?? null,
      data.video_url ?? null,
      data.alt_img,
      data.alt_banner_img,
      data.subtitle,
      data.quotes_words,
      data.author_name,
      data.published_At,
    ];

    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM blog_master WHERE id = ?",
      [result.insertId],
    );

    return rows[0];
  }

  // ---------- UPDATE ----------
  async updateBlog(id: number, data: any) {
    const conn = await this.db.connectMysql();

    // 1️⃣ Fetch existing row to know old image
    const [oldRows]: any = await conn.execute(
      "SELECT image_url, banner_image_url, pdf_url, status, published_At FROM blog_master WHERE id = ?",
      [id],
    );

    const oldImage = oldRows[0]?.image_url || null;
    const oldBannerImage = oldRows[0]?.banner_image_url || null;
    const oldPdf = oldRows[0]?.pdf_url || null;
    const oldStatus = oldRows[0]?.status || null;

    if ((data.status == 1 || data.status == 3) && oldStatus == 4) {
      data.published_At = new Date();
    } else {
      data.published_At = oldRows[0]?.published_At;
    }

    // 2️⃣ If no new image passed, keep old image
    if (!data.image_url) {
      data.image_url = oldImage;
    }
    if (!data.banner_image_url) {
      data.banner_image_url = oldBannerImage;
    }
    if (!data.pdf_url) {
      data.pdf_url = oldPdf;
    }

    // 3️⃣ If new image uploaded & path changed → delete old file
    if (data.image_url && oldImage && data.image_url !== oldImage) {
      const fullPath = path.join(__dirname, "../../", oldImage); // adjust if needed
      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (err) {
        console.error("Error deleting old blog image:", err);
      }
    }

    if (
      Number(data.status) === 3 &&
      oldBannerImage === null &&
      !data.banner_image_url
    ) {
      throw new Error("Image for banner is required");
    }

    if (Number(data.status) !== 3) {
      data.banner_image_url = null;
    }

    const sql = `
    UPDATE blog_master 
    SET category_Id = ?, 
        title = ?, 
        description = ?, 
        slug = ?, 
        image_url = ?, 
        banner_image_url = ?, 
        status = ?, 
        updated_by = ?, 
        meta_title = ?, 
        keywords = ?, 
        meta_desription = ?,
        video_url = ?,
        pdf_url = ?,
        category_type_id = ?,
        alt_img = ?,
        alt_banner_img = ?,
        subtitle = ?,
        quotes_words = ?,
        author_name = ?,
        published_At = ?
    WHERE id = ?
  `;

    const values = [
      data.category_Id,
      data.title,
      data.description,
      data.slug,
      data.image_url,
      data.banner_image_url ?? null,
      data.status,
      data.updated_by,
      data.meta_title,
      data.keywords,
      data.meta_desription,
      data.video_url ?? null,
      data.pdf_url ?? null,
      data.category_type_id,
      data.alt_img,
      data.alt_banner_img,
      data.subtitle,
      data.quotes_words,
      data.author_name,
      data.published_At,
      id,
    ];

    await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM blog_master WHERE id = ?",
      [id],
    );

    return rows[0];
  }

  // ---------- DELETE ----------
  async deleteBlog(id: number) {
    const conn = await this.db.connectMysql();

    const [oldRows]: any = await conn.execute(
      "SELECT image_url FROM blog_master WHERE id = ?",
      [id],
    );

    const oldImage = oldRows[0]?.image_url;
    if (oldImage) {
      const fullPath = path.join(__dirname, "../../", oldImage);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }

    const sql = `DELETE FROM blog_master WHERE id = ?`;
    const [result]: any = await conn.execute(sql, [id]);

    return result.affectedRows > 0;
  }

  // ---------- GET ONE ----------
  async getBlogById(id: number) {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      "SELECT * FROM blog_master WHERE id = ?",
      [id],
    );
    return rows[0] || null;
  }

  // ---------- GET ALL ----------
  async getAllBlogs() {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      "SELECT * FROM blog_master ORDER BY created_At DESC",
    );
    return rows;
  }

  async incrementViewCount(id: number) {
    const conn = await this.db.connectMysql();

    const sql = `
    UPDATE blog_master 
    SET view_count = IFNULL(view_count, 0) + 1,
        updated_At = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

    await conn.execute(sql, [id]);

    const [rows]: any = await conn.execute(
      "SELECT id, view_count FROM blog_master WHERE id = ?",
      [id],
    );

    return rows[0];
  }

  async getBlogBySlug(slug: string) {
    const conn = await this.db.connectMysql();

    const [rows]: any = await conn.execute(
      "SELECT * FROM blog_master WHERE slug = ? LIMIT 1",
      [slug],
    );

    return rows[0] || null;
  }

  async getNews(filters: any) {
    let sql = `
      SELECT 
       n.*,
       ct.name AS category_type_name
       FROM news_master n
       INNER JOIN category_type_master ct ON n.category_type = ct.id
      WHERE 1=1
    `;

    const params: any[] = [];

    let sortColumn = "n.published_At"; // default
    let sortOrder = "DESC"; // default

    const allowedSort = ["id", "created_At"];
    const allowedOrder = ["asc", "desc"];

    if (filters.sort_by && allowedSort.includes(filters.sort_by)) {
      sortColumn = `n.${filters.sort_by}`;
    }

    if (filters.order && allowedOrder.includes(filters.order.toLowerCase())) {
      sortOrder = filters.order.toUpperCase();
    }

    if (filters.category_type) {
      sql += ` AND n.category_type = ?`;
      params.push(Number(filters.category_type));
    }

    sql += ` ORDER BY ${sortColumn} ${sortOrder}`;

    if (filters.limit) {
      sql += ` LIMIT ?`;
      params.push(Number(filters.limit));
    }

    if (filters.offset) {
      sql += ` OFFSET ?`;
      params.push(Number(filters.offset));
    }
    const conn = await this.db.connectMysql();

    const [rows]: any = await conn.execute(sql, params);
    return rows;
  }

  async getNewsById(id: number) {
    try {
      const conn = await this.db.connectMysql();
      const [rows]: any = await conn.execute(
        "SELECT * FROM news_master WHERE id = ?",
        [id],
      );

      if (!rows || rows.length === 0) {
        throw new Error("News not found");
      }
      return rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  async blogsStatusUpdate(
    id: number,
    status: number,
    updated_by: number,
  ): Promise<any> {
    try {
      let query = "";
      let values: any[] = [];
      const conn = await this.db.connectMysql();

      // if (status === 3) {
      //   const [rows]: any = await conn.execute(
      //     "SELECT COUNT(*) AS count FROM blog_master WHERE status = 3"
      //   );

      //   if (rows[0].count >= 3) {
      //     throw new Error("Only 3 blog items can have active status");
      //   }
      // }

      query = `UPDATE blog_master SET status = ?, updated_by = ? WHERE id = ?`;
      values = [status, updated_by, id];

      return this.db.connectMysql().then(async (connection) => {
        const [result] = await connection.execute(query, values);
        return result;
      });
    } catch (error) {
      throw error;
    }
  }

  async newsStatusUpdate(
    id: number,
    status: number,
    updated_by: number,
  ): Promise<any> {
    try {
      let query = "";
      let values: any[] = [];
      const conn = await this.db.connectMysql();

      // if (status === 3) {
      //   const [rows]: any = await conn.execute(
      //     "SELECT COUNT(*) AS count FROM news_master WHERE status = 3"
      //   );

      //   if (rows[0].count >= 3) {
      //     throw new Error("Only 3 news items can have active status");
      //   }
      // }

      query = `UPDATE news_master SET status = ?, updated_by = ? WHERE id = ?`;
      values = [status, updated_by, id];

      return this.db.connectMysql().then(async (connection) => {
        const [result] = await connection.execute(query, values);
        return result;
      });
    } catch (error) {
      throw error;
    }
  }

  // ---------- CREATE ----------
  async createNews(data: any) {
    if (data.status == 1 || data.status == 3) {
      data.published_At = new Date();
    } else {
      data.published_At = null;
    }

    const sql = `
    INSERT INTO news_master 
    (title, description, slug, image_url, banner_image_url, status, created_by, updated_by, meta_title, keywords, meta_desription, quotes_words,author_name,alt_img,alt_banner_img, category_type, video_url, subtitle, published_At)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const values = [
      data.title,
      data.description,
      data.slug,
      data.image_url, // <- e.g. /uploads/blog-123.png
      data.banner_image_url ?? null,
      data.status || 1,
      data.created_by,
      data.updated_by,
      data.meta_title,
      data.keywords,
      data.meta_desription,
      data.quotes_words,
      data.author_name,
      data.alt_img,
      data.alt_banner_img ?? null,
      data.category_type,
      data.video_url ?? null,
      data.subtitle,
      data.published_At,
    ];

    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM news_master WHERE id = ?",
      [result.insertId],
    );

    return rows[0];
  }

  // ---------- UPDATE ----------
  async updateNews(id: number, data: any) {
    const conn = await this.db.connectMysql();

    // 1️⃣ Fetch existing row to know old image
    const [oldRows]: any = await conn.execute(
      "SELECT image_url, banner_image_url, status, published_At FROM news_master WHERE id = ?",
      [id],
    );

    const oldImage = oldRows[0]?.image_url || null;
    const oldBannerImage = oldRows[0]?.banner_image_url || null;
    const oldStatus = oldRows[0]?.status || null;

    if ((data.status == 1 || data.status == 3) && oldStatus == 4) {
      data.published_At = new Date();
    } else {
      data.published_At = oldRows[0]?.published_At;
    }

    // 2️⃣ If no new image passed, keep old image
    if (!data.image_url) {
      data.image_url = oldImage;
    }

    if (!data.banner_image_url) {
      // if (!oldBannerImage) {
      //   throw new Error("Banner image is required");
      // }
      // keep old banner if exists
      data.banner_image_url = oldBannerImage;
    }

    // 3️⃣ If new image uploaded & path changed → delete old file
    if (data.image_url && oldImage && data.image_url !== oldImage) {
      const fullPath = path.join(__dirname, "../../", oldImage); // adjust if needed
      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (err) {
        console.error("Error deleting old news image:", err);
      }
    }

    if (
      Number(data.status) === 3 &&
      oldBannerImage === null &&
      !data.banner_image_url
    ) {
      throw new Error("Image for banner is required");
    }

    if (Number(data.status) !== 3) {
      data.banner_image_url = null;
    }

    const sql = `
    UPDATE news_master 
    SET 
        title = ?, 
        description = ?,
        image_url = ?, 
        banner_image_url = ?, 
        status = ?, 
        updated_by = ?, 
        meta_title = ?, 
        keywords = ?, 
        meta_desription = ?,
        quotes_words = ?,
        author_name = ?,
        alt_img = ?,
        alt_banner_img = ?,
        category_type = ?,
        video_url = ?,
        subtitle = ?,
        published_At = ?
    WHERE id = ?
  `;

    const values = [
      data.title,
      data.description,
      data.image_url,
      data.banner_image_url ?? null,
      data.status,
      data.updated_by,
      data.meta_title,
      data.keywords,
      data.meta_desription,
      data.quotes_words,
      data.author_name,
      data.alt_img,
      data.alt_banner_img ?? null,
      data.category_type,
      data.video_url ?? null,
      data.subtitle,
      data.published_At,
      id,
    ];

    await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM news_master WHERE id = ?",
      [id],
    );

    return rows[0];
  }

  // ---------- DELETE ----------
  async deleteNews(id: number) {
    const conn = await this.db.connectMysql();

    const [oldRows]: any = await conn.execute(
      "SELECT image_url FROM news_master WHERE id = ?",
      [id],
    );

    const oldImage = oldRows[0]?.image_url;
    if (oldImage) {
      const fullPath = path.join(__dirname, "../../", oldImage);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }

    const sql = `DELETE FROM news_master WHERE id = ?`;
    const [result]: any = await conn.execute(sql, [id]);

    return result.affectedRows > 0;
  }

  async getSocialMedia() {
    const conn = await this.db.connectMysql();
    const [pages]: any = await conn.execute(
      `SELECT sm.*, ct.name as category_type_name FROM social_media_master sm
       INNER JOIN category_type_master ct ON sm.category_type_id = ct.id
       ORDER BY sm.id desc`,
    );
    return pages;
  }

  async createSocialMedia(data: any) {
    const connection = await this.db.connectMysql();

    const [deactivatingRows]: any = await connection.execute(
      `UPDATE social_media_master 
        set status = 1
        where status = 3;`,
    );

    const sql = `
    INSERT INTO social_media_master 
    (title, subtitle, description, image_url, url, status, createdBy, updatedBy, alt_img, category_type_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const values = [
      data.title,
      data.subtitle,
      data.description ?? null,
      data.image_url, // <- e.g. /uploads/blog-123.png
      data.url,
      data.status || 3,
      data.created_by,
      data.updated_by ?? null,
      data.alt_img,
      data.category_type_id || 6,
    ];

    const conn = await this.db.connectMysql();
    const [result]: any = await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM social_media_master WHERE id = ?",
      [result.insertId],
    );

    return rows[0];
  }

  async getSocialMediaById(id: number) {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT *, ct.name  FROM social_media_master sm
       INNER JOIN category_type_master ct ON sm.category_type_id = ct.id
       WHERE sm.id = ?`,
      [id],
    );
    return rows[0] || null;
  }

  async updateSocialMedia(id: number, data: any) {
    const connection = await this.db.connectMysql();

    const [deactivatingRows]: any = await connection.execute(
      `UPDATE social_media_master 
        set status = 1
        where status = 3;`,
    );

    const conn = await this.db.connectMysql();

    // 1️⃣ Fetch existing row to know old image
    const [oldRows]: any = await conn.execute(
      "SELECT image_url FROM social_media_master WHERE id = ?",
      [id],
    );

    const oldImage = oldRows[0]?.image_url || null;

    // 2️⃣ If no new image passed, keep old image
    if (!data.image_url) {
      data.image_url = oldImage;
    }

    // 3️⃣ If new image uploaded & path changed → delete old file
    if (data.image_url && oldImage && data.image_url !== oldImage) {
      const fullPath = path.join(__dirname, "../../", oldImage); // adjust if needed
      try {
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      } catch (err) {
        console.error("Error deleting old social media image:", err);
      }
    }

    const sql = `
    UPDATE social_media_master 
    SET title = ?, subtitle = ?, description = ?, image_url = ?, url = ?, status = ?, updatedBy = ?, alt_img = ?, category_type_id = ?
    WHERE id = ?
  `;

    const values = [
      data.title,
      data.subtitle,
      data.description ?? null,
      data.image_url,
      data.url,
      data.status || 3,
      data.updated_by,
      data.alt_img,
      data.category_type_id || 6,
      id,
    ];

    await conn.execute(sql, values);

    const [rows]: any = await conn.execute(
      "SELECT * FROM social_media_master WHERE id = ?",
      [id],
    );

    return rows[0];
  }

  async deleteSocialMedia(id: number) {
    const conn = await this.db.connectMysql();

    const sql = `DELETE FROM social_media_master WHERE id = ?`;
    const [result]: any = await conn.execute(sql, [id]);

    return result.affectedRows > 0;
  }

  async socialMediaStatusUpdate(
    id: number,
    status: number,
    updated_by: number,
  ): Promise<any> {
    try {
      let query = "";
      let values: any[] = [];
      const conn = await this.db.connectMysql();

      if (status === 3) {
        const [rows]: any = await conn.execute(
          "SELECT COUNT(*) AS count FROM social_media_master WHERE status = 3",
        );
        console.log(rows[0].count);

        if (rows[0].count >= 1) {
          throw new Error("Only 1 social media item can have active status");
        }
      }

      query = `UPDATE social_media_master SET status = ?, updatedBy = ? WHERE id = ?`;
      values = [status, updated_by, id];

      return this.db.connectMysql().then(async (connection) => {
        const [result] = await connection.execute(query, values);
        return result;
      });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  // =======================================================================  ROLE PAGE MAPPING =======================================================================

  async getRole() {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT * FROM rolemaster WHERE status = 1 ORDER BY id`,
    );
    return rows;
  }

  async getRoleList() {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(`SELECT
        rm.id AS roleId,
        rm.name AS roleName,
        pm.id AS pageId,
        pm.name AS pageName,
        pm.slug AS slug
      FROM rolepagemapping rpm
      INNER JOIN rolemaster rm ON rm.id = rpm.roleId
      INNER JOIN page_master pm ON pm.id = rpm.pageId
      ORDER BY rm.id, pm.id;`);

    const roleMap: any = {};

    rows.forEach((row: any) => {
      if (!roleMap[row.roleId]) {
        roleMap[row.roleId] = {
          roleId: Number(row.roleId),
          roleName: row.roleName,
          permissions: [],
        };
      }

      roleMap[row.roleId].permissions.push({
        pageId: String(row.pageId),
        pageName: row.pageName,
        slug: row.slug,
      });
    });

    const roleList = Object.values(roleMap);
    return roleList;
  }

  async getAllPages() {
    const conn = await this.db.connectMysql();
    const [pages]: any = await conn.execute(
      `SELECT id,name,slug FROM page_master ORDER BY id`,
    );
    return pages;
  }

  // ---------- CREATE ----------
  async createRolePageMapping(data: any) {
    const conn = await this.db.connectMysql();

    // Check if mapping exists
    const [rows]: any = await conn.execute(
      `SELECT id FROM rolepagemapping WHERE roleId = ? AND pageId = ?`,
      [data.roleId, data.pageId],
    );

    // If exists → DELETE
    if (rows.length > 0) {
      await conn.execute(
        `DELETE FROM rolepagemapping WHERE roleId = ? AND pageId = ?`,
        [data.roleId, data.pageId],
      );
      return {
        action: "Deleted",
        roleId: data.roleId,
        pageId: data.pageId,
      };
    }

    // If not exists → INSERT
    const insertSql = `
    INSERT INTO rolepagemapping
    (roleId, pageId, status, createdBy, updatedBy)
    VALUES (?, ?, ?, ?, ?)
  `;

    const values = [
      data.roleId,
      data.pageId,
      data.status ?? 1,
      data.createdBy,
      data.updatedBy,
    ];

    const [result]: any = await conn.execute(insertSql, values);

    const [inserted]: any = await conn.execute(
      `SELECT * FROM rolepagemapping WHERE id = ?`,
      [result.insertId],
    );

    return {
      action: "Inserted",
      data: inserted[0],
    };
  }

  // ---------- GET USER ----------
  async getUser() {
    const conn = await this.db.connectMysql();
    const [rows]: any = await conn.execute(
      `SELECT um.id, um.roleID, rm.name as role, um.fullName, um.email FROM usermaster um
      INNER JOIN rolemaster rm ON rm.id = um.roleId
      ORDER BY id;`,
    );
    return rows;
  }

  // ---------- CREATE USER ----------
  async createUser(data: any) {
    const connection = await this.db.connectMysql();

    const [rows]: any = await connection.execute(
      `SELECT id, email, fullName 
      FROM usermaster 
      WHERE email = ? OR fullName = ?
      LIMIT 1`,
      [data.email, data.username],
    );

    if (rows[0].email == data.email) {
      throw new Error("Email already exists.");
    }

    if (rows[0].fullName == data.username) {
      throw new Error("Username already exists.");
    }

    const conn = await this.db.connectMysql();

    const insertSql = `
    INSERT INTO usermaster
    (roleId, userTypeId, fullName, email, phone, password, isEmailSent, status, token, createdBy, updatedBy)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

    const values = [
      data.roleId,
      data.userTypeId || 1,
      data.username,
      data.email,
      data.phone || 9999999999,
      data.password,
      data.isEmailSent || 1,
      data.status || 1,
      data.token,
      data.createdBy,
      data.updatedBy,
    ];

    const [result]: any = await conn.execute(insertSql, values);

    return result;
  }

  async deleteUser(id: number) {
    const conn = await this.db.connectMysql();

    const sql = `DELETE FROM usermaster WHERE id = ?`;
    const [result]: any = await conn.execute(sql, [id]);

    return result.affectedRows > 0;
  }

  // ---------- LATEST AT RUPANTAR ----------
  async getLatestAtRupantar() {
    const conn = await this.db.connectMysql();

    try {
      const [news]: any = await conn.execute(
        `SELECT n.*,
       ct.name AS category_type_name
       FROM news_master n
       INNER JOIN category_type_master ct ON n.category_type = ct.id
      WHERE 1=1
       ORDER BY created_At DESC
       LIMIT 1`,
      );

      const [blogs]: any = await conn.execute(
        `SELECT c.name AS category_name,
        ct.name AS category_type_name,
       b.*
      FROM blog_master b
      INNER JOIN category_master c ON b.category_Id = c.id
      INNER JOIN category_type_master ct ON b.category_type_id = ct.id
      WHERE 1=1
       ORDER BY created_At DESC
       LIMIT 1`,
      );

      const [social]: any = await conn.execute(
        `SELECT sm.*, ct.name as category_type_name FROM social_media_master sm
       INNER JOIN category_type_master ct ON sm.category_type_id = ct.id
       ORDER BY createdAt DESC
       LIMIT 1`,
      );

      return {
        news: news[0] || null,
        blog: blogs[0] || null,
        socialMedia: social[0] || null,
      };
    } catch (error) {
      throw error;
    }
  }
}
