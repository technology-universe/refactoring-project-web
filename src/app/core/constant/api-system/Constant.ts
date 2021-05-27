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
    SM_USER_CHANGE_ROLE: 'user/changeRole/{user_id}',
    SM_USER_CHANGE_STATUS: 'user/changeStatus/{user_id}',
    SM_USER_RESET_PASS: 'user/resetPassword/{user_id}',
    //UPLOAD
    UPLOAD: 'file/upload',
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
    //DEPARTMENT
    DEPARTMENT_GET_LIST: "Department",
    //POSITION
    POSITION_GET_LIST: "position",
    //statistic
    STATISTIC_GET_LIST: "statistic",
    STATISTIC_GET_LIST_DATA: "statistic/data",
    STATISTIC_GET_LISTPAGING: 'emailConfig/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',

    //GROUP PERMISSION
    SM_GP_GET_LIST: 'permissionGroup?searchKey={searchKey}',
    SM_GP_LIST_PAGING: 'permissionGroup/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_GP_CREATE: 'permissionGroup',
    SM_GP_DELETE: 'permissionGroup/{id}',
    SM_GP_UPDATE: 'permissionGroup/{id}',
    SM_GP_DETAIL: 'permissionGroup/{id}',
    //PERMISSION OBJECT
    SM_PO_GET_LIST: 'permObject?searchKey={searchKey}',
    SM_PO_LIST_PAGING: 'permObject/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SM_PO_CREATE: 'permObject',
    SM_PO_DELETE: 'permObject/{id}',
    SM_PO_UPDATE: 'permObject/{id}',
    SM_PO_DETAIL: 'permObject/{id}',
    //PERMISSION
    SM_PERM_GET_LIST_BY_GP: 'permission?permissionGroupId={id}',
    SM_PERM_GET_LIST: 'permission',
    SM_PERM_CREATE: 'permission',
    SM_PERM_UPDATE: 'permission/{id}',
    //USER PERMISSION
    SM_UP_GET_LIST_BY_GP: 'userPermGroup?permissionGroupId={id}&searchKey={searchKey}',
    SM_UP_CREATE: 'userPermGroup',
    SM_UP_DELETE_USER_FROM_GP: 'userPermGroup/{permGroupId}/{userId}',
    SM_UP_DELETE_ALL_UP_BY_USERID: 'userPermGroup/byUserId/{userId}',
    SM_UP_DELETE_ALL_UP_BY_GPID: 'userPermGroup/byPermGroup/{permGroupId}',
}