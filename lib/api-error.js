export class ApiError extends Error {
    constructor(
        message,
        {
            status = 400,
            code = "BAD_REQUEST",
            details = null,
        } = {}
    ) {
        super(message);

        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export function apiErrorResponse(error) {
    if (error instanceof ApiError) {
        return Response.json(
            {
                success: false,
                error: {
                    code: error.code,
                    message: error.message,
                    ...(error.details && {
                        details: error.details,
                    }),
                },
            },
            {
                status: error.status,
            }
        );
    }

    console.error("[API_ERROR]", error);

    return Response.json(
        {
            success: false,
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "در سرور خطایی رخ داده است. لطفاً دوباره تلاش کنید.",
            },
        },
        {
            status: 500,
        }
    );
}