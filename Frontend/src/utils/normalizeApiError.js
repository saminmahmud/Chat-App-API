export const normalizeApiError = (error) => {
    const result = {
        fieldErrors: {},
        formErrors: [],
        globalError: null,
    };

    const status = error?.status;

    if (status === "FETCH_ERROR") {
        result.globalError = "Unable to connect to the server.";
        return result;
    }

    if (status === "TIMEOUT_ERROR") {
        result.globalError = "Request timed out. Please try again.";
        return result;
    }

    if (typeof status === "number" && status >= 500) {
        result.globalError = "Server error. Please try again later.";
        return result;
    }

    if (status === "PARSING_ERROR") {
        result.globalError = "Unexpected server response.";
        return result;
    }

    if (status === 429) {
        result.globalError = "Too many requests. Please try again later.";
        return result;
    }

    const data = error?.data;

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        result.globalError = "Something went wrong. Please try again.";
        return result;
    }

    Object.entries(data).forEach(([field, value]) => {
        const messages = Array.isArray(value)
            ? value.filter((item) => typeof item === "string")
            : typeof value === "string"
                ? [value]
                : [];

        if (!messages.length) return;

        if (field === "detail" || field === "non_field_errors") {
            result.formErrors.push(...messages);
        } else {
            result.fieldErrors[field] = messages;
        }
    });

    if (
        !Object.keys(result.fieldErrors).length &&
        !result.formErrors.length
    ) {
        result.globalError = "Something went wrong. Please try again.";
    }

    return result;
};