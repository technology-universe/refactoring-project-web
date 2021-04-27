export const Constant = {
    AUTH_LOGIN: 'login',
    AUTH_RESET_PASS: 'resetPassword',
    //SYSTEM MANAGEMENT USER
    SM_USER_CREATE: 'user',
    SM_USER_DELETE: 'user/{user_id}',
    SM_USER_UPDATE: 'user/{user_id}',
    SM_USER_DETAIL: 'user/{user_id}',
    SM_USER_GET_LIST: 'user',
    SM_USER_LIST_PAGING: 'user/listPaging',
    SM_USER_CHANGE_PASS: 'user/changePassword/{user_id}',

    // ADMINISTRATIVE UNIT CATEGORY
    PROVINCE: 'Province',
    DISTRICT: 'District',
    DISTRICT_OF: 'District/of/{code}',
    WARD: 'Ward',
    WARD_OF: 'Ward/of/{code}',
    
    // ETHNIC CATEGORY
    ETH_GET_LIST: "Ethnic",
    ETH_GET_BY_ID: "Ethnic/{id}",
    ETH_LIST_PAGING: "Ethnic/listPaging",
    
    // RELIGION CATEGORY
    RC_GET_LIST: "Religion",
    RC_GET_BY_ID: "Religion/{id}",
    RC_LIST_PAGING: "Religion/listPaging",

    // ECONOMIC CATEGORY
    EC_GET_LIST: "Economic",
    EC_CREATE: "Economic",
    EC_UPDATE: "Economic/{id}",
    EC_DELETE: "Economic/{id}",
    EC_GET_BY_ID: "Economic/{id}",
    EC_LIST_PAGING: "Economic/listPaging"
}