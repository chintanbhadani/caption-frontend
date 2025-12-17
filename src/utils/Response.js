export const ResponseCode = {
    OK: 200,
    CREATED: 201,
    ACCEPTED: 202,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    SERVER_ERROR: 500,
};

export const ResponseMsg = {
    SERVER_ERROR: 'Something went wrong! Please try again later.',
    LOGIN_SUCCESS: 'Login Successfully',
    USER_NOT_EXIST: 'User does not exist',
    USER_NOT_ACTIVE: 'You profile is currently not active',
    USER_REGISTER_SUCCESS: 'User registered successfully',
    USER_ALREADY_EXIST: 'User already exist',
    NOT_AUTHORIZE: 'You are not authorize to access this resource',
};
