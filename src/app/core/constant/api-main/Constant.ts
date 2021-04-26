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
    ETH_GET_LIST: "EthnicCategory",
    ETH_GET_BY_ID: "EthnicCategory/{id}",
    ETH_LIST_PAGING: "EthnicCategory/listPaging",

    // RELIGION CATEGORY
    RC_GET_LIST: "ReligionCategory",
    RC_GET_BY_ID: "Religioncategory/{id}",
    RC_LIST_PAGING: "ReligionCategory/listPaging",

    //UNIT CATEGORY
    NATINALITY_LIST: 'nationality',
    NATINALITY_DETAIL: 'nationality/{unit_id}',

    //UNIT CATEGORY
    GENDER_LIST: 'Gender',
    GENDER_DETAIL: 'Gender/{unit_id}',


}