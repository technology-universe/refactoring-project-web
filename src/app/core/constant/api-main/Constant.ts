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


    SORT_BY: '?sortBy={sortby}',
    SEARCH_KEY: '?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
    // ADMINISTRATIVE UNIT CATEGORY
    PROVINCE: 'Province',
    DISTRICT: 'District',
    DISTRICT_OF: 'District/of/{code}',
    WARD: 'Ward',
    WARD_OF: 'Ward/of/{code}',

    // ETHNIC CATEGORY
    ETH_GET_LIST: "Ethnic?searchKey={searchKey}",
    ETH_GET_BY_ID: "Ethnic/{id}",
    ETH_LIST_PAGING: "Ethnic/listPaging?pageIndex={page}&sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    
    // RELIGION CATEGORY
    RC_GET_LIST: "Religion",
    RC_GET_BY_ID: "Religion/{id}",
    RC_LIST_PAGING: "Religion/listPaging",

    //NATINALITY CATEGORY
    NATINALITY_LIST: 'Nationality',
    NATINALITY_DETAIL: 'nationality/{unit_id}',

    //GENDER CATEGORY
    GENDER_LIST: 'Gender',
    GENDER_DETAIL: 'Gender/{unit_id}',

    // ECONOMIC CATEGORY
    EC_GET_LIST: "Economic",
    EC_CREATE: "Economic",
    EC_UPDATE: "Economic/{id}",
    EC_DELETE: "Economic/{id}",
    EC_GET_BY_ID: "Economic/{id}",
    EC_LIST_PAGING: "Economic/listPaging",

    // ADMINISTRATIVE FORMALITY
    AF_GET_LIST: "AdmstrFormalities",
    AF_GET_BY_ID: "AdmstrFormalities/{id}",

    // ADMINISTRATIVE SECTOR
    AS_GET_LIST: "AdmstrSector",
    AS_GET_BY_ID: "AdmstrSector/{id}",
    //LEGALDOCUMENTTYPE CATEGORY
    LEGALDOCUMENTTYPE_LIST: 'LegalDocumentType',
    LEGALDOCUMENTTYPE_DETAIL: 'LegalDocumentType/{unit_id}',

    //ADMINISTRATIVEDOCUMENTTYPE CATEGORY
    ADMINISTRATIVEDOCUMENTTYPE_LIST: 'AdministrativeDocumentType',
    ADMINISTRATIVEDOCUMENTTYPE_DETAIL: 'AdministrativeDocumentType/{unit_id}',

    //STATEAGENCY CATEGORY
    STATEAGENCY_LIST: 'StateAgency',
    STATEAGENCY_DETAIL: 'StateAgency/{unit_id}',
}
