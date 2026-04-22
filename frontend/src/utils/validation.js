
export const valdateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
    }


export const isEmpty = (value) => {
    return !value || value.trim() === "";
};


export const isValidPhone = (phone) => {
    // only accept phn number starting with 98 or 97 and having 10 digits

    return /^(98|97)[0-9]{8}$/.test(phone);
};

export const minLength = (value, len) => {
    return value && value.trim().length >= len;
};

export const validateFields = (fields) => {
    const errors = {};

    for (const key in fields) {
        if (!fields[key]) {
            errors[key] = `${key} is required`;
        }
    }

    return errors;
};