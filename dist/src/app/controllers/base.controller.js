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
Object.defineProperty(exports, "__esModule", { value: true });
const awilix_express_1 = require("awilix-express");
class BaseController {
    constructor() {
        this.convertProperResponse = (responseJSON) => {
            if (responseJSON) {
                if (Array.isArray(responseJSON)) {
                    return responseJSON.map((item) => {
                        if (typeof item == "object" && item !== null) {
                            for (const [key, value] of Object.entries(item)) {
                                if (typeof value == "object" &&
                                    Object.prototype.toString.call(value) !== "[object Date]") {
                                    item[key] = this.__convert_hash(value);
                                }
                                else {
                                    item[key] = value;
                                }
                            }
                        }
                        return item;
                    });
                }
                else if (typeof responseJSON == "object" && responseJSON !== null) {
                    for (const [key, value] of Object.entries(responseJSON)) {
                        if (typeof value == "object" &&
                            Object.prototype.toString.call(value) !== "[object Date]") {
                            responseJSON[key] = this.__convert_hash(value);
                        }
                        else {
                            responseJSON[key] = value;
                        }
                    }
                    return responseJSON;
                }
                else {
                    return responseJSON;
                }
            }
        };
    }
    // common function to conver buffer keys into hash
    // public static __convert_hash(key): string {
    //   let hashKey: any;
    //   if (key != null) {
    //     hashKey = "0x" + Buffer.from(key).toString("hex").toUpperCase();
    //   } else {
    //     hashKey = null;
    //   }
    //   return hashKey;
    // }
    hasWhiteSpace(s) {
        return /\s/g.test(s);
    }
    __convert_hash(key) {
        let hashKey;
        if (key != null) {
            hashKey = "0x" + Buffer.from(key).toString("hex").toUpperCase();
        }
        else {
            hashKey = null;
        }
        return hashKey;
    }
    index(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            res.send("Running application successfully!");
        });
    }
    downloadLogFile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            var fs = require("fs");
            const stream = require("stream");
            var data = fs.readFileSync("log.txt", "utf8");
            const readStream = new stream.PassThrough();
            res.setHeader("Content-Type", "text/html");
            res.set("Content-disposition", "attachment; filename=log.text");
            readStream.pipe(res);
            return res.status(200).send(data);
        });
    }
}
__decorate([
    (0, awilix_express_1.route)("/"),
    (0, awilix_express_1.GET)()
], BaseController.prototype, "index", null);
__decorate([
    (0, awilix_express_1.route)("/downloadLogs"),
    (0, awilix_express_1.GET)()
], BaseController.prototype, "downloadLogFile", null);
exports.default = BaseController;
