export const Constant = {
    AUTH_LOGIN: 'login',
    AUTH_RESET_PASS: 'resetPassword',
    AUTH_LOGOUT: 'logout/{user_id}',
    AUTH_TOKEN_VALIDATE: '/validateToken',
    //PROFILE USER
    USER_DETAIL: 'user/{user_id}',
    USER_UPDATE: 'user/{user_id}',
    USER_CHANGE_PASS: 'user/changePassword/{user_id}',
    //SYSTEM MANAGEMENT USER
    SM_USER_CREATE: 'user',
    SM_USER_DELETE: 'user/{user_id}',
    SM_USER_UPDATE: 'user/{user_id}',
    SM_USER_DETAIL: 'user/{user_id}',
    SM_USER_GET_LIST: 'user',
    SM_USER_LIST_PAGING: 'user/listPaging',
    SM_USER_CHANGE_PASS: 'user/changePassword/{user_id}',

    //UNIT CATEGORY
    NATINALITY_LIST: 'nationality',
    NATINALITY_DETAIL: 'nationality/{unit_id}',

    SM_USER_CHANGE_STATUS: 'user/changeStatus/{user_id}',
    SM_USER_RESET_PASS: 'user/resetPassword/{user_id}',

    //ROLE
    ROLE_GET_LIST: "role",
    //UNIT
    UNIT_GET_LIST: "unit",
    //POSITION
    POSITION_GET_LIST: "position",

    //UNIT CATEGORY
    GENDER_LIST: 'Gender',
    GENDER_DETAIL: 'Gender/{unit_id}',
}