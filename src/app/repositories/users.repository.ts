import { clearGlobalAppDefaultCred } from "firebase-admin/lib/app/credential-factory";
import UsersModel from "../models/users.model";
import CommonRepository from "./common.repository";
import 'dotenv/config';
export default class UserRepository extends CommonRepository<UsersModel> {
  public db: any;
  constructor(database) {
    super(database);
    this.db = database;
  }

  async getContent(type: string, page: string): Promise<any> {
    try {
      const connection = await this.db.connectMysql();
      const [pagesResult]: any = await connection.execute(`SELECT DISTINCT(page) FROM content_master`);
      const existingPages = pagesResult.map((row: any) => row.page);
      
      let TodayWinStudentDetailsResponse;

      if (existingPages.includes(page)) {
        
        TodayWinStudentDetailsResponse = ` SELECT types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master 
          WHERE page = ? `;
        const [typesResult]: any = await connection.execute(`SELECT DISTINCT(types) FROM content_master WHERE page = ? `,[page]);
        const existingTypes = typesResult.map((row: any) => row.types);

        if (existingTypes.includes(type)) {
          TodayWinStudentDetailsResponse += ` AND types = ? `;
          return await connection
            .execute(TodayWinStudentDetailsResponse, [page,type])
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
      const ReachDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ReachDetails,[type,page])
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
      const ImpactDetails = `select stats,description,url from stats_master cm WHERE cm.types = ? and cm.page = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(ImpactDetails,[type,page])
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
          .execute(departmentByIdDetails,[departmentId])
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
      const allPages = `select distinct(page) from content_master `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(allPages)
          .then((allPages) => {
            return allPages[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async getPageTypes(page: string): Promise<any> {
    try {
      const pageTypes = `select distinct(types) from content_master where page = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(pageTypes,[page])
          .then((pageTypes) => {
            return pageTypes[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }
  async postContactForm(full_name: string, email: string, phone: string, message: string, departmentId: any): Promise<any> {
    try {
      const ContactDetails = `INSERT INTO contact_master (full_name,email,phone,message,departmentId) VALUES (?,?,?,?,?) `;
      return this.db.connectMysql().then(async (connection) => {
        return connection
        .execute(ContactDetails,[full_name,email,phone,message,departmentId])
        .then((ContactDetails) => {
            return ContactDetails
          });
      });
    } catch (error) {
      throw error;
    }
  }

  async postSubmitResume(data: any): Promise<any> {
    try {
      const {first_name=null, last_name=null, email=null, cv_url, phone=null, consent=null} = data;
      let values;
      let addData;
			
      addData = `INSERT INTO career_master (first_name, last_name, email, cv_url, phone, consent) VALUES (?,?,?,?,?,?) `;
      values = [first_name, last_name, email, cv_url, phone, consent]                       
      
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(addData,values).then((addData) => {
          return addData[0]
        });
      });
    
    } catch (error) {
      throw error;
    }
  }
 
  async postLoggedIn(fullName: string, password: string): Promise<any> {
    try {
      const loginDetails = `SELECT fullName,password FROM usermaster WHERE fullName = ? `;
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(loginDetails,[fullName]).then((loginDetails) => {
          return loginDetails
        });
      });
    
    } catch (error) {
      throw error;
    }
  }
  async postAddContent(data: any): Promise<any> {
    try {
      const {type = null, page = null, imageUrl = null, title = null, description = null, name = null, event = null, videoUrl = null,stats = null} = data;
      let values;
      let addData;
			
      if(type == 'reach' || type == 'impact'){
        addData = `INSERT INTO stats_master (types, page, stats, description) VALUES (?,?,?,?) `;
        values = [type, page, stats, description]              
      }
      else{
        addData = `INSERT INTO content_master (types, page, name, event, title, description, imageUrl, videoUrl, createdBy,updatedBy) VALUES (?,?,?,?,?,?,?,?,1,1) `;
        values = [type, page, name, event, title, description, imageUrl, videoUrl]                       
      }
      
      return this.db.connectMysql().then(async (connection) => {
        return connection.execute(addData,values).then((addData) => {
          return addData[0]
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
      const adminData = `SELECT id, types as type, page, imageUrl, title, description, event, name, videoUrl FROM content_master order by page`;

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(adminData)
          .then((adminData) => {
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
  async deleteAdminContent(type: string, id: string, status: string): Promise<any> {
    try {
      let deleteById;
        if (type === "reach" || type === "impact") {
          deleteById = `UPDATE stats_master SET status = ? WHERE id = ? `;
        }
        else{
          deleteById = `UPDATE content_master SET status = ? WHERE id = ? `;
        }

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(deleteById,[status,id])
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
       let getByIdDetails =null;
       if (type === "reach" || type === "impact") {
          getByIdDetails = `SELECT id, types, stats, description from stats_master WHERE types = ? AND id = ? `;
        }
        else{
          getByIdDetails = `SELECT id, types, title, description, name, event, imageUrl, videoUrl from content_master WHERE types = ? AND id = ? `;
        }

      return this.db.connectMysql().then(async (connection) => {
        return connection
          .execute(getByIdDetails,[type,id])
          .then((getByIdDetails) => {
            return getByIdDetails[0];
          });
      });
    } catch (error) {
      throw error;
    }
  }

async editContent(data: any, type: string, id: string): Promise<any> {
  try {
    let query = '';
    let values: any[] = [];

    if (type === 'reach' || type === 'impact') {
      query = `UPDATE stats_master SET stats = ?, description = ? WHERE types = ? AND id = ?`;
      values = [data.stats, data.description, type, id];
    } else {
      query = `UPDATE content_master SET title = ?, description = ?, name = ?, event = ?, imageUrl = ?, videoUrl = ?,  createdBy = ?, updatedBy = ? WHERE types = ? AND id = ?`;
      values = [data.title, data.description, data.name, data.event, data.imageUrl, data.videoUrl, 1, 1, type, id];
    }

    return this.db.connectMysql().then(async (connection) => {
      const [result] = await connection.execute(query, values);
      return result;
    });
  } catch (error) {
    throw error;
  }
}

async postAddPage(data: any): Promise<any> {
  try {
    const {name, slug} = data;
    let values;
    let addData;

    values = [name, slug];         
    addData = `INSERT INTO page_master (name, slug, createdBy, updatedBy) VALUES (?,?,1,1) `;
    
    return this.db.connectMysql().then(async (connection) => {
      return connection.execute(addData,values).then((addData) => {
        return addData[0]
      });
    });
  
  } catch (error) {
    throw error;
  }
}

async postAddType(data: any): Promise<any> {
  try {
    console.log(data)
    const {name, slug, page_id} = data;
    let values;
    let addData;
    // const connection = await this.db.connectMysql();
    // const [pagesResult]: any = await connection.execute(`SELECT DISTINCT(page) FROM content_master`);
    // const [page_id]: any = await connection.execute(`SELECT id FROM page_master WHERE name = ?`, [page]);
    // console.log("hi")
    // console.log(page_id[0].id)
    addData = `INSERT INTO section_master (page_id, name, slug, createdBy, updatedBy) VALUES (?,?,?,1,1) `;
    values = [name, slug];         
    
    return this.db.connectMysql().then(async (connection) => {
      return connection.execute(addData,[data.page_id,data.name, data.slug]).then((addData) => {
        return addData[0]
      });
    });
  
  } catch (error) {
    throw error;
  }
}

}
