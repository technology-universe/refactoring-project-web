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
    SM_USER_GET_LIST: 'user?searchKey={searchKey}',
    SM_USER_LIST_PAGING: 'user/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_USER_CHANGE_PASS: 'user/changePassword/{user_id}',

    SM_USER_CHANGE_STATUS: 'user/changeStatus/{user_id}',
    SM_USER_RESET_PASS: 'user/resetPassword/{user_id}',
    //SYSTEM MANAGEMENT MAIL
    SM_MAIL_CREATE: 'emailConfig',
    SM_MAIL_DELETE: 'emailConfig/{id}',
    SM_MAIL_UPDATE: 'emailConfig/{id}',
    SM_MAIL_DETAIL: 'emailConfig/{id}',
    SM_MAIL_GET_LIST: 'emailConfig?searchKey={searchKey}',
    SM_MAIL_LIST_PAGING: 'emailConfig/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_MAIL_ACTIVATE: 'emailConfig/select/{id}',
    //ROLE
    ROLE_GET_LIST: "role",
    //UNIT
    UNIT_GET_LIST: "unit",
    //POSITION
    POSITION_GET_LIST: "position",
    //GROUP PERMISSION
    SM_GR_PERM_GET_LIST: 'permissionGroup?searchKey={searchKey}',
    SM_GR_PERM_LIST_PAGING: 'permissionGroup/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_GR_PERM_CREATE: 'permissionGroup',
    SM_GR_PERM_DELETE: 'permissionGroup/{id}',
    SM_GR_PERM_UPDATE: 'permissionGroup/{id}',
    SM_GR_PERM_DETAIL: 'permissionGroup/{id}',
    //PERMISSION
    SM_PERM_GET_LIST: 'permission?searchKey={searchKey}',
    SM_PERM_LIST_PAGING: 'permission/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_PERM_CREATE: 'permission',
    SM_PERM_DELETE: 'permission/{id}',
    SM_PERM_UPDATE: 'permission/{id}',
    SM_PERM_DETAIL: 'permission/{id}',
}