/** @format */

import BaseService from "./base.service";
import JWTHelper from "../helpers/jwt.helper";
import bcrypt from "bcrypt";
import { error } from "console";
import nodemailer from "nodemailer";
import "dotenv/config";
import * as crypto from "crypto";

import { page } from "./enum";

export default class UsersService extends BaseService {
  private usersRepository: any;
  JWTHelper: any;
  constructor(usersRepository) {
    super();
    this.usersRepository = usersRepository;
    this.JWTHelper = new JWTHelper();
  }

  async getAllAsync(type: string, page: string) {
    try {
      const a = await this.usersRepository.getContent(type, page);

      const imageURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        if (item.imageUrl == 0) item.imageUrl = null;
        else item.imageUrl = imageURL + item.imageUrl;

        if (page === "impact" && type === "downloads")
          item.videoUrl = imageURL + item.videoUrl;
      }
      return a;
    } catch {
      throw error;
    }
  }
  async getReachAsync(type: string, page: string) {
    const a = await this.usersRepository.getReachContent(type, page);

    return a;
  }

  async getImpactAsync(type: string, page: string) {
    try {
      const a = await this.usersRepository.getImpactContent(type, page);

      const imageURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        item.url = imageURL + item.url;
        // console.log(item.url)
      }
      return a;
    } catch {
      throw error;
    }
    // return await this.usersRepository.getImpactContent(type,page);
  }

  async getDepartmentIdAsync() {
    return await this.usersRepository.getDepartmentId();
  }
  async getPagesAsync() {
    return await this.usersRepository.getPages();
  }
  async getPageTypesAsync(page: string) {
    return await this.usersRepository.getPageTypes(page);
  }

  async postSubmitResumeAsync(data: any) {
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
    return await this.usersRepository.postSubmitResume(data);
  }

  async sendEmail(to: string, subject: string, body: string) {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      body,
      html: `${body}`,
    };
    return transporter.sendMail(mailOptions);
  }
  async postContactAsync(
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    message: string,
    departmentId: any,
  ) {
    const full_name = `${first_name} ${last_name}`;

    const phone_regex = /^[6-9]\d{9}$/;
    if (!phone_regex.test(phone)) {
      throw new Error("Invalid phone number format.");
    }

    const email_regex = /^[a-z][a-zA-Z0-9._]+@[a-zA-Z0-9]+\.[a-zA-Z]{2,}$/;
    if (!email_regex.test(email)) {
      throw new Error("Invalid email format.");
    }

    if (
      !first_name ||
      !last_name ||
      !email ||
      !phone ||
      !message ||
      !departmentId
    ) {
      throw new Error("All fields are mandatory");
    }

    const validDepartment =
      await this.usersRepository.getDepartmentById(departmentId);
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

    await this.sendEmail(data.email, subject, emailBody);
    return await this.usersRepository.postContactForm(
      full_name,
      email,
      phone,
      message,
      departmentId,
    );
  }

  async postLoginAsync(username: string, password: string) {
    if (!username || !password) {
      throw new Error("Username and password are required.");
    }

    const admin = await this.usersRepository.postLoggedIn(username, password);

    const rows = admin[0];
    // console.log(rows, "rows");
    if (!rows || rows.length === 0) {
      throw new Error("User not found");
    }

    const hashedPassword = String(rows[0].password);

    const isMatch = await bcrypt.compare(password, hashedPassword);

    if (!isMatch) {
      throw new Error("Invalid credentials");
    }

    const tokenPayload = {
      id: rows[0].id || "1",
      roleId: rows[0].roleId,
      username: rows[0].fullName,
    };

    // console.log(tokenPayload, "tokenPayload");

    const { accessToken } = await this.JWTHelper.generateToken(tokenPayload);

    return {
      accessToken,
      username: rows[0].username,
    };
  }

  async postAddContentAsync(data: any) {
    const {
      type,
      page,
      title,
      description,
      name,
      event,
      videoUrl,
      stats,
      imageUrl,
      adminId,
    } = data;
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
    return await this.usersRepository.postAddContent(data);
  }

  async getAdminContentAsync() {
    try {
      const a = await this.usersRepository.getAdminContent();
      return a;
      const imageURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        item.imageUrl = imageURL + item.imageUrl;
      }
      return a;
    } catch {
      throw error;
    }
  }

  // Get content by type and id
  async getAdminContentByPageAsyncbk(id: string) {
    try {
      const contentData = await this.usersRepository.getAdminContentByPage(id);

      if (!contentData || contentData.length === 0) {
        throw new Error("No content found for this page.");
      }

      const imageURL = process.env.IMAGE_URL || "";

      // Step 1: Append full image URLs
      const formattedData = contentData.map((item: any) => ({
        ...item,
        imageUrl: item.imageUrl ? imageURL + item.imageUrl : null,
      }));

      // Step 2: Group by page_id → section_id
      const pageMap: Record<string, any> = {};

      for (const item of formattedData) {
        const pageId = item.page_id;
        const sectionId = item.section_id;

        if (!pageMap[pageId]) {
          pageMap[pageId] = {
            page_id: pageId,
            page_name: item.page_name,
            page_slug: item.page_slug,
            sections: {},
          };
        }

        if (!pageMap[pageId].sections[sectionId]) {
          pageMap[pageId].sections[sectionId] = {
            section_id: sectionId,
            section_name: item.section_name,
            items: [],
          };
        }

        // Remove redundant fields before pushing
        const {
          section_id,
          section_name,
          page_id,
          page_name,
          page_slug,
          ...cleanItem
        } = item;
        pageMap[pageId].sections[sectionId].items.push(cleanItem);
      }

      // Step 3: Convert grouped object to array format
      const groupedPages = Object.values(pageMap).map((page: any) => ({
        page_id: page.page_id,
        page_name: page.page_name,
        page_slug: page.page_slug,
        sections: Object.values(page.sections),
      }));

      return groupedPages;
    } catch (error) {
      console.error("Error in getAdminContentByPageAsync (service):", error);
      throw error;
    }
  }

  async deleteContentAsync(type: string, id: string, status: string) {
    try {
      return await this.usersRepository.deleteAdminContent(type, id, status);
    } catch {
      throw error;
    }
  }

  async getAdminContentByPageAsync(id: string) {
    try {
      // Fetch combined content + stats from the UNION query
      const combinedData = await this.usersRepository.getStatsDataByPageId(id);

      if (!combinedData || combinedData.length === 0) {
        throw new Error("No content or stats found for this page.");
      }

      const imageURL = process.env.IMAGE_URL || "";

      // Step 1: Append full image URLs
      const formattedData = combinedData.map((item: any) => ({
        ...item,
        imageUrl: item.imageUrl ? imageURL + item.imageUrl : null,
      }));

      // Step 2: Group by page_id → section_id
      const pageMap: Record<string, any> = {};

      for (const item of formattedData) {
        const pageId = item.page_id;
        const sectionId = item.section_id;

        if (!pageMap[pageId]) {
          pageMap[pageId] = {
            page_id: pageId,
            page_name: item.page_name,
            page_slug: item.page_slug,
            sections: {},
          };
        }

        if (!pageMap[pageId].sections[sectionId]) {
          pageMap[pageId].sections[sectionId] = {
            section_id: sectionId,
            section_name: item.section_name,
            items: [],
          };
        }

        // Mark the data source
        const source = item.videoUrl === "" ? "stats_master" : "content_master";

        // Remove redundant grouping fields
        const {
          section_id,
          section_name,
          page_id,
          page_name,
          page_slug,
          ...cleanItem
        } = item;

        pageMap[pageId].sections[sectionId].items.push({
          ...cleanItem,
          source,
        });
      }

      // Step 3: Convert grouped object into an array
      const groupedPages = Object.values(pageMap).map((page: any) => ({
        page_id: page.page_id,
        page_name: page.page_name,
        page_slug: page.page_slug,
        sections: Object.values(page.sections),
      }));

      return groupedPages;
    } catch (error) {
      console.error("Error in getAdminContentByPageAsync (service):", error);
      throw error;
    }
  }

  async getByIdAsync(type: string, id: any) {
    try {
      const a = await this.usersRepository.getById(type, id);

      if (!(type === "reach" || type === "impact")) {
        const imageURL = process.env.IMAGE_URL || "";

        // for (const item of a) {
        //   if (item.imageUrl == 0) item.imageUrl = null;
        //   else item.imageUrl = imageURL + item.imageUrl;
        // }
      }
      if (!a[0]) {
        throw error;
      }
      return a;
    } catch {
      throw error;
    }
  }

  async editContentWithoutImageAsync(
    data: any,
    type: string,
    id: string,
    adminId: number,
  ) {
    try {
      return await this.usersRepository.editContentWithoutImage(
        data,
        type,
        id,
        adminId,
      );
    } catch (error) {
      throw error;
    }
  }
  async editContentAsync(data: any, type: string, id: string, adminId: number) {
    try {
      return await this.usersRepository.editContent(data, type, id, adminId);
    } catch (error) {
      throw error;
    }
  }

  async postAddPageAsync(data: any, adminId: number) {
    return await this.usersRepository.postAddPage(data, adminId);
  }

  async postAddTypeAsync(data: any, adminId: number) {
    return await this.usersRepository.postAddType(data, adminId);
  }

  async getReportAsync(page_id: string) {
    try {
      const a = await this.usersRepository.getReport(page_id);
      const reportURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        if (item.url == 0) item.url = null;
        else item.url = reportURL + item.url;
      }
      return a;
    } catch {
      throw error;
    }
  }

  async getAllReportsAsync() {
    try {
      const a = await this.usersRepository.getAllReports();
      const reportURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        if (item.url == 0) item.url = null;
        else item.url = reportURL + item.url;
      }
      return a;
    } catch {
      throw error;
    }
  }

  async postReportAsync(page_id: string, dataArray: any, reportFile: any) {
    try {
      if (!reportFile) {
        // console.log('error report');
        throw new Error("Upload the Report file");
      }
      return await this.usersRepository.postReport(
        page_id,
        dataArray,
        reportFile,
      );
    } catch (error) {
      throw error;
    }
  }

  async getReportByIdAsync(page_id: string) {
    try {
      const a = await this.usersRepository.getReportById(page_id);
      const reportURL = process.env.IMAGE_URL || "";

      for (const item of a) {
        if (item.url == 0) item.url = null;
        else item.url = reportURL + item.url;
      }
      return a;
    } catch {
      throw error;
    }
  }

  async updateReportAsync(page_id: string, dataArray: any, reportFile: any) {
    try {
      // if (!reportFile) {
      //   throw new Error("Upload the Report file");
      // }
      return await this.usersRepository.updateReport(
        page_id,
        dataArray,
        reportFile,
      );
    } catch (error) {
      throw error;
    }
  }

  async deleteReportAsync(id: string) {
    try {
      return await this.usersRepository.deleteReport(id);
    } catch {
      throw error;
    }
  }
  async updatePasswordAsync(
    userId: number,
    oldPassword: string,
    newPassword: string,
  ) {
    try {
      if (!oldPassword || !newPassword) {
        throw new Error("All fields are required.");
      }

      const user = await this.usersRepository.getUserById(userId);
      if (!user) {
        throw new Error("User not found.");
      }

      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        throw new Error("Enter correct old password.");
      }
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      return await this.usersRepository.updatePassword(userId, hashedPassword);
    } catch (error) {
      throw error;
    }
  }

  async getAdminContactInfoAsync() {
    try {
      const a = await this.usersRepository.getAdminContactInfo();
      return a;
    } catch {
      throw error;
    }
  }

  // Validate all login data and make login
  async validateStudentLogin(): Promise<any> {
    const { accessToken, refreshToken } = await this.JWTHelper.generateToken({
      id: "1",
      name: "shajman",
    });
    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  }

  async getHeaders() {
    try {
      const headers = await this.usersRepository.getHeadersContent();

      const childArray = [];

      headers.map((item) => {
        if (item.parentId > 0) {
          if (!childArray[item.parentId]) {
            childArray[item.parentId] = [];
          }
          childArray[item.parentId].push(item);
        }
      });

      const finalData = [];

      headers.map((item) => {
        if (item.parentId == 0) {
          if (!childArray[item.id]) {
            item.child = [];
          } else {
            item.child = childArray[item.id];
          }

          finalData.push(item);
        }
      });

      return finalData;
    } catch {
      throw error;
    }
  }

  async updateHeaders(dataArray: any) {
    try {
      return await this.usersRepository.updateHeaderData(dataArray);
    } catch (error) {
      throw error;
    }
  }

  async getSeoData(pageId: string) {
    try {
      const seoData = await this.usersRepository.getSeoDataByPageId(pageId);

      if (seoData.length > 0) {
        const data = seoData[0];

        data.keywords = data.keywords.split(",");

        return data;
      } else {
        throw new Error("Data not found.");
      }
    } catch {
      throw error;
    }
  }

  async updateSeo(
    pageId: string,
    title: string,
    description: string,
    keywords: any,
  ) {
    try {
      return await this.usersRepository.updateSeoData(
        pageId,
        title,
        description,
        keywords,
      );
    } catch (error) {
      throw error;
    }
  }

  async getFooters() {
    try {
      const footers = await this.usersRepository.getFootersContent();

      const links = [];

      footers.socialLinks.map((item) => {
        if (
          item.name == "icon-1" ||
          item.name == "icon-2" ||
          item.name == "icon-3" ||
          item.name == "icon-4"
        ) {
          links.push(item);
        } else {
          if (item.name == "map") {
            footers.map = item;
          } else if (item.name == "footer_logo") {
            footers.logo = item;
          } else if (item.name == "copyright") {
            footers.copyright = item;
          }
        }
      });

      footers.socialLinks = links;

      return footers;
    } catch {
      throw error;
    }
  }

  async updatSectionData(dataArray: any) {
    try {
      return await this.usersRepository.updatSectionData(dataArray);
    } catch (error) {
      throw error;
    }
  }

  async upsertPartnerLogos(logos: any[]) {
    const results = [];

    for (const logo of logos) {
      if (logo.id) {
        const updated = await this.usersRepository.updatePartnerLogo(logo);
        if (updated) {
          results.push({ type: "updated", data: updated });
        }
      } else {
        const inserted = await this.usersRepository.insertPartnerLogo(logo);
        results.push({ type: "inserted", data: inserted });
      }
    }

    return results;
  }

  async getAllPartnerLogo() {
    try {
      const logos = await this.usersRepository.getPartnerLogo();
      const imageURL = process.env.IMAGE_URL || "";

      const updatedLogos = logos.map((item: any) => ({
        ...item,
        img_url: item.img_url ? imageURL + item.img_url : null,
      }));

      return updatedLogos;
    } catch (error) {
      throw new Error(error.message || "Failed to fetch partner logos");
    }
  }

  async upsertStats(stats: any[]) {
    const results = [];

    for (const s of stats) {
      if (s.id) {
        const updated = await this.usersRepository.updateStats(s);
        if (updated) {
          results.push({ type: "updated", data: updated });
        }
      } else {
        const inserted = await this.usersRepository.insertStats(s);
        results.push({ type: "inserted", data: inserted });
      }
    }

    return results;
  }

  // Blog Categories
  createCategory(data: any, adminId: number) {
    return this.usersRepository.insertCategory({
      ...data,
      status: 1,
      created_by: adminId,
      updated_by: adminId,
    });
  }

  getAllCategories() {
    return this.usersRepository.findAll();
  }

  getCategoryById(id: number) {
    return this.usersRepository.findById(id);
  }

  updateCategory(id: number, data: any, adminId: number) {
    return this.usersRepository.updateCategory({
      id,
      ...data,
      updated_by: adminId,
    });
  }

  softDeleteCategory(id: number, adminId: number) {
    return this.usersRepository.softDeleteCategory(id, adminId);
  }

  getAllCategoryTypes(module: string) {
    return this.usersRepository.findAllCategoryType(module);
  }

  getCategoryTypesById(id: number) {
    return this.usersRepository.findCategoryTypeById(id);
  }

  async getBlogs(query: any) {
    const blogs = await this.usersRepository.getBlogs({
      category_id: query.category_id,
      category_type_id: query.category_type_id,
      status: query.status,
      search: query.search,
      created_by: query.created_by,
      min_views: query.min_views,
      max_views: query.max_views,
      sort_by: query.sort_by,
      order: query.order,
      limit: query.limit,
      offset: query.offset,
    });

    const imageURL = process.env.IMAGE_URL || "";

    for (const blog of blogs) {
      if (blog.image_url) {
        blog.image_url = imageURL + blog.image_url;
      }
      if (blog.banner_image_url) {
        blog.banner_image_url = imageURL + blog.banner_image_url;
      }
      if (blog.category_type_id === 2 && blog.pdf_url) {
        blog.pdf_url = imageURL + blog.pdf_url;
      }
    }

    return blogs;
    // return this.usersRepository.getBlogs({
    //   category_id: query.category_id,
    //   status: query.status,
    //   search: query.search,
    //   created_by: query.created_by,
    //   min_views: query.min_views,
    //   max_views: query.max_views,
    //   sort_by: query.sort_by,
    //   order: query.order,
    //   limit: query.limit,
    //   offset: query.offset,
    // });
  }

  //blog status update
  // ----- GENERATE UNIQUE SLUG -----
  async generateUniqueSlug(title: string, excludeId: number | null = null) {
    const baseSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    let slug = baseSlug;
    let counter = 1;

    while (await this.usersRepository.slugExists(slug, excludeId)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  }

  async createBlog(data: any) {
    data.slug = await this.generateUniqueSlug(data.title);
    return await this.usersRepository.createBlog(data);
  }

  async updateBlog(id: number, data: any) {
    if (data.title) {
      data.slug = await this.generateUniqueSlug(data.title, id);
    }
    return await this.usersRepository.updateBlog(id, data);
  }

  async deleteBlog(id: number) {
    return await this.usersRepository.deleteBlog(id);
  }

  async getBlogById(id: number) {
    // return await this.usersRepository.getBlogById(id);

    const blog = await this.usersRepository.getBlogById(id);

    if (!blog) return null;

    const imageURL = process.env.IMAGE_URL || "";

    if (blog.image_url) {
      blog.image_url = imageURL + blog.image_url;
    }

    if (blog.banner_image_url) {
      blog.banner_image_url = imageURL + blog.banner_image_url;
    }

    return blog;
  }

  async getAllBlogs() {
    return await this.usersRepository.getAllBlogs();
  }

  async incrementViewCount(id: number) {
    return await this.usersRepository.incrementViewCount(id);
  }

  async getBlogBySlug(slug: string) {
    return await this.usersRepository.getBlogBySlug(slug);
  }

  async getNews(query: any) {
    // return this.usersRepository.getNews({
    //   sort_by: query.sort_by,
    //   order: query.order,
    //   limit: query.limit,
    //   offset: query.offset,
    // });

    const news = await this.usersRepository.getNews({
      sort_by: query.sort_by,
      order: query.order,
      limit: query.limit,
      offset: query.offset,
      category_type: query.category_type,
    });

    const imageURL = process.env.IMAGE_URL || "";

    for (const item of news) {
      if (item.image_url) {
        item.image_url = imageURL + item.image_url;
      }

      if (item.banner_image_url) {
        item.banner_image_url = imageURL + item.banner_image_url;
      }
    }

    return news;
  }

  async getNewsById(id: number) {
    // try {
    //   return await this.usersRepository.getNewsById(id);
    // } catch (error) {
    //   throw error;
    // }

    try {
      const news = await this.usersRepository.getNewsById(id);

      if (!news) return null;

      const imageURL = process.env.IMAGE_URL || "";

      if (news.image_url) {
        news.image_url = imageURL + news.image_url;
      }

      if (news.banner_image_url) {
        news.banner_image_url = imageURL + news.banner_image_url;
      }

      return news;
    } catch (error) {
      throw error;
    }
  }

  async blogsStatusUpdate(id: number, status: number, updated_by: number) {
    try {
      return await this.usersRepository.blogsStatusUpdate(
        id,
        status,
        updated_by,
      );
    } catch (error) {
      throw error;
    }
  }

  async newsStatusUpdate(id: number, status: number, updated_by: number) {
    try {
      return await this.usersRepository.newsStatusUpdate(
        id,
        status,
        updated_by,
      );
    } catch (error) {
      throw error;
    }
  }

  async createNews(data: any) {
    data.slug = await this.generateUniqueSlug(data.title);
    return await this.usersRepository.createNews(data);
  }

  async updateNews(id: number, data: any) {
    if (data.title) {
      data.slug = await this.generateUniqueSlug(data.title, id);
    }
    return await this.usersRepository.updateNews(id, data);
  }

  async deleteNews(id: number) {
    return await this.usersRepository.deleteNews(id);
  }

  async getSocialMedia() {
    const socialMedia = await this.usersRepository.getSocialMedia();

    const imageURL = process.env.IMAGE_URL || "";

    for (const socialMediaPost of socialMedia) {
      if (socialMediaPost.image_url) {
        socialMediaPost.image_url = imageURL + socialMediaPost.image_url;
      }
    }

    return socialMedia;
  }

  async createSocialMedia(data: any) {
    data.slug = await this.generateUniqueSlug(data.title);
    return await this.usersRepository.createSocialMedia(data);
  }

  async getSocialMediaById(id: number) {
    const socialMedia = await this.usersRepository.getSocialMediaById(id);

    if (!socialMedia) return null;

    const imageURL = process.env.IMAGE_URL || "";

    if (socialMedia.image_url) {
      socialMedia.image_url = imageURL + socialMedia.image_url;
    }

    return socialMedia;
  }

  async updateSocialMedia(id: number, data: any) {
    return await this.usersRepository.updateSocialMedia(id, data);
  }

  async deleteSocialMedia(id: number) {
    return await this.usersRepository.deleteSocialMedia(id);
  }

  async socialMediaStatusUpdate(
    id: number,
    status: number,
    updated_by: number,
  ) {
    try {
      return await this.usersRepository.socialMediaStatusUpdate(
        id,
        status,
        updated_by,
      );
    } catch (error) {
      throw error;
    }
  }

  // =======================================================================  ROLE PAGE MAPPING =======================================================================

  async getRole() {
    return await this.usersRepository.getRole();
  }

  async getRolePageMapping() {
    const allPageList = await this.usersRepository.getAllPages();
    const roleList = await this.usersRepository.getRoleList();

    return {
      allPageList,
      roleList,
    };
  }

  async createRolePageMapping(data: any) {
    return await this.usersRepository.createRolePageMapping(data);
  }

  async getUser() {
    return await this.usersRepository.getUser();
  }

  generateStrongPassword(length = 8): string {
    const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lower = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const special = "@#$!%*?&";
    const alphabets = upper + lower;

    if (length < 3) {
      throw new Error("Password length must be at least 3");
    }

    // Mandatory characters (ONLY ONE of each)
    const chars = [
      upper[crypto.randomInt(0, upper.length)], // 1 Capital
      numbers[crypto.randomInt(0, numbers.length)], // 1 Number
      special[crypto.randomInt(0, special.length)], // 1 Special
    ];

    // Remaining characters: ONLY alphabets
    const remainingLength = length - chars.length;

    for (let i = 0; i < remainingLength; i++) {
      chars.push(alphabets[crypto.randomInt(0, alphabets.length)]);
    }

    // Shuffle to avoid predictable pattern
    for (let i = chars.length - 1; i > 0; i--) {
      const j = crypto.randomInt(0, i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    return chars.join("");
  }

  async sendUserCredentialsEmail(
    email: string,
    username: string,
    password: string,
  ) {
    const subject = "Your Account Credentials";

    const emailBody = `
    <p>Hello,</p>

    <p>Your account has been created successfully.</p>

    <p><b>Username:</b> ${username}</p>
    <p><b>Password:</b> ${password}</p>

    <br/>
    <p>Regards,<br/>Rupantar Team</p>
  `;

    await this.sendEmail(email, subject, emailBody);
  }
  async createUser(data: any) {
    data.username = data.username;

    if (!data.username || !data.email || !data.roleId) {
      throw {
        status: 400,
        message: "Required fields missing",
      };
    }

    if (/\s/.test(data.username)) {
      throw {
        status: 400,
        message: "Username must not contain whitespace",
      };
    }

    const plainPassword = this.generateStrongPassword(8);

    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    const token = crypto.randomBytes(32).toString("hex");

    const userData = {
      ...data,
      password: hashedPassword,
      token,
    };

    const result = await this.usersRepository.createUser(userData);

    await this.sendUserCredentialsEmail(
      data.email,
      data.username,
      plainPassword,
    );

    return result;
  }

  async deleteUser(id: number) {
    return await this.usersRepository.deleteUser(id);
  }

  async getLatestAtRupantar() {
    const data = await this.usersRepository.getLatestAtRupantar();
    const imageURL = process.env.IMAGE_URL || "";

    for (const key in data) {
      const item = data[key];
      if (!item) continue;

      if (item.image_url) {
        item.image_url = imageURL + item.image_url;
      }

      if (item.banner_image_url) {
        item.banner_image_url = imageURL + item.banner_image_url;
      }
    }

    return data;
  }
}
