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
class UserRepository extends common_repository_1.default {
    constructor(database) {
        super(database);
        this.db = database;
    }
    getContent(type) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const TodayWinStudentDetails = `select * from content_master cm  where cm.types = '${type}'`;
                return this.db.connectMysql().then((connection) => __awaiter(this, void 0, void 0, function* () {
                    return connection
                        .execute(TodayWinStudentDetails)
                        .then((TodayWinStudentDetailsResponse) => {
                        return TodayWinStudentDetailsResponse[0];
                    });
                }));
            }
            catch (error) {
                console.log(error);
                throw error;
            }
        });
    }
}
exports.default = UserRepository;
