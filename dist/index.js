"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const injector_1 = __importDefault(require("./src/app/injector"));
const injector = new injector_1.default();
injector.run((port) => console.log(`Server started and running on port ${port}.`));
