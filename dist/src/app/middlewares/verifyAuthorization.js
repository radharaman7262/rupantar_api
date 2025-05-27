"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = (req, res, next) => {
    const bearerToken = req.header("authorization");
    if (typeof bearerToken !== "undefined") {
        const token_array = bearerToken.split(" ");
        const token = token_array[1];
        req.token = token;
        next();
    }
    else {
        res.sendStatus(403);
    }
};
