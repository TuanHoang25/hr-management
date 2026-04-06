class ApiResponse {
    constructor({ success = false, code = 500, message = null, result = null, errorDetail = null, traceId = null }) {
        this.success = success;
        this.code = code;
        this.message = message;
        this.result = result;
        this.errorDetail = errorDetail;
        this.traceId = traceId;
    }

    static Success(code = 200, result = null, message = "OK") {
        return new ApiResponse({
            success: true,
            code,
            message,
            result,
            errorDetail: null,
            traceId: null
        });
    }

    static Success200(result = null, message = "OK") {
        return ApiResponse.Success(200, result, message);
    }

    static Success201(result = null, message = "Created") {
        return ApiResponse.Success(201, result, message);
    }

    static Error(code = 500, message = "Server Error.", errorDetail = null, traceId = null) {
        return new ApiResponse({
            success: false,
            code,
            message,
            result: null,
            errorDetail,
            traceId
        });
    }

    static Error400(message = "Invalid data.", errorDetail = null) {
        return ApiResponse.Error(400, message, errorDetail);
    }

    static Error404(message = "Not found.", errorDetail = null) {
        return ApiResponse.Error(404, message, errorDetail);
    }

    static Error500(message = "Server Error.", errorDetail = null, traceId = null) {
        return ApiResponse.Error(500, message, errorDetail, traceId);
    }

    static CustomException(customException) {
        return new ApiResponse({
            success: false,
            code: customException.statusCode || 500,
            message: customException.message || "Custom exception",
            result: null,
            errorDetail: customException.errorDetails || null,
            traceId: customException.traceId || null
        });
    }
}

export default ApiResponse;

export const respond = (res, apiResponse) => {
    return res.status(apiResponse.code).json(apiResponse);
};

export const respondSuccess = (res, data = null, message = "OK", code = 200) => {
    return respond(res, ApiResponse.Success(code, data, message));
};

export const respondCreated = (res, data = null, message = "Created") => {
    return respond(res, ApiResponse.Success201(data, message));
};

export const respondBadRequest = (res, message = "Invalid data.", errorDetail = null) => {
    return respond(res, ApiResponse.Error400(message, errorDetail));
};

export const respondNotFound = (res, message = "Not found.", errorDetail = null) => {
    return respond(res, ApiResponse.Error404(message, errorDetail));
};

export const respondServerError = (res, message = "Server Error.", errorDetail = null, traceId = null) => {
    return respond(res, ApiResponse.Error500(message, errorDetail, traceId));
};
