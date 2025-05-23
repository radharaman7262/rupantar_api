import { Response } from "express";

export default class ApplicationException extends Error {
	message: string = "An unexpected error ocurred.";

	constructor(message: string = "An unexpected error ocurred.") {
		super(message);

		this.message = message;
	}

	handleException(message: string, res: Response) {
		res.status(400).send(this.customErrorData(message));
	}

	customErrorData(_message: string): any {
		return {
			status: 400,
			error: true,
			message: _message,
		};
	}

	manualMessage(errMessage: string): any {
		if (
			errMessage
				.toLocaleLowerCase()
				.includes("violation of primary key constraint")
		) {
			return "Details already exists..!";
		} else if (
			errMessage
				.toLocaleLowerCase()
				.includes("violation of unique key constraint")
		) {
			return "Details already exists..!";
		} else if (
			errMessage
				.toLocaleLowerCase()
				.includes("incorrect syntax near the keyword 'for'")
		) {
			return "Update called, but ID not pass ..!";
		} else {
			return errMessage;
		}
	}
	handleResultOutput(result: any): any {
		if (result.recordsets.length == 0 && result.rowsAffected[0] == 1)
			return true;

		var outStatus = result.recordset[0].OutStatus;
		var outMessage = result.recordset[0].OutMessage;
		var lastID = result.recordset[0].LastID;

		if (outStatus == "ERROR") {
			var errorID = result.recordset[0].ErrorID;
			let error: any = {
				code: errorID,
				message: outMessage,
				status: outStatus,
				success: false,
			};
			throw error;
		} else {
			return lastID; //result.recordset[0].LastID;
		}
	}
}
