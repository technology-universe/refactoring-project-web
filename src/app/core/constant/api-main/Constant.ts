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
    PROVINCE: 'Province?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
    DISTRICT_OF: 'District/of/{code}?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
    WARD_OF: 'Ward/of/{code}?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',

    // ETHNIC CATEGORY
    ETH_GET_LIST: "Ethnic?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    ETH_GET_BY_ID: "Ethnic/{id}",
    ETH_LIST_PAGING: "Ethnic/listPaging?pageIndex={page}&sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    
    // RELIGION CATEGORY
    RC_GET_LIST: "Religion?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    RC_GET_BY_ID: "Religion/{id}",
    RC_LIST_PAGING: "Religion/listPaging?pageIndex={page}&sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",

    //NATINALITY CATEGORY
    NATINALITY_LIST: 'Nationality',
    NATINALITY_SEARCH: "Nationality?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    NATINALITY_DETAIL: 'nationality/{id}',

    //GENDER CATEGORY
    GENDER_LIST: 'Gender',
    GENDER_SEARCH: "Gender?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    GENDER_DETAIL: 'Gender/{id}',

    // ECONOMIC CATEGORY
    EC_GET_LIST: "EconomicSector",
    EC_LIST_PAGING: "EconomicSector/listPaging",
    EC_SEARCH: "EconomicSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    EC_CREATE: "EconomicSector",
    EC_UPDATE: "EconomicSector/{id}",
    EC_DELETE: "EconomicSector/{id}",
    EC_GET_BY_ID: "EconomicSector/{id}",
    EC_GET_BY_PARENTCODE: "EconomicSector/of/{id}",
    
    // ADMSTRPROCED
    AF_GET_LIST: "AdmstrProced?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    AF_GET_BY_ID: "AdmstrProced/{id}",

    // ADMSTRPROCED SECTOR
    AS_GET_LIST: "AdmstrProcedSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    AS_GET_SEARCH: "AdmstrProcedSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    AS_GET_BY_ID: "AdmstrProcedSector/{id}",

    //LEGALDOCTYPE CATEGORY
    LEGALDOCTYPE_LIST: 'LegalDocType',
    LEGALDOCTYPE_SEARCH: "LegalDocType?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    LEGALDOCTYPE_DETAIL: 'LegalDocType/{id}',

    //ADMSTRDOCTYPE CATEGORY
    ADMSTRDOCTYPE_LIST: 'AdmstrDocType',
    ADMSTRDOCTYPE_SEARCH: "AdmstrDocType?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    ADMSTRDOCTYPE_DETAIL: 'AdmstrDocType/{id}',

    //STATEAGENCY CATEGORY
    STATEAGENCY_LIST: 'StateAgency',
    STATEAGENCY_SEARCH: "StateAgency?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    STATEAGENCY_DETAIL: 'StateAgency/{id}',
    STATEAGENCY_GET_BY_PARENTCODE: "StateAgency/of/{id}",

    // PRODUCT SECTOR CATEGORY
    PRODUCTSECTOR_LIST: "ProductSector",
    PRODUCTSECTOR_LIST_PAGING: "ProductSector/listPaging",
    PRODUCTSECTOR_SEARCH: "ProductSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    PRODUCTSECTOR_CREATE: "ProductSector",
    PRODUCTSECTOR_UPDATE: "ProductSector/{id}",
    PRODUCTSECTOR_DELETE: "ProductSector/{id}",
    PRODUCTSECTOR_GET_BY_ID: "ProductSector/{id}",
    PRODUCTSECTOR_GET_BY_PARENTCODE: "ProductSector/of/{id}",

    // ADMSTRPROCEDLEVEL
    ADMSTRPROCEDLEVEL_GET_LIST: 'AdmstrProcedLevel?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',

    // EXIM GOOD CATEGORY
    EXIMGOOD_LIST: "ProductSector",
    EXIMGOOD_LIST_PAGING: "ProductSector/listPaging",
    EXIMGOOD_SEARCH: "ProductSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    EXIMGOOD_CREATE: "ProductSector",
    EXIMGOOD_UPDATE: "ProductSector/{id}",
    EXIMGOOD_DELETE: "ProductSector/{id}",
    EXIMGOOD_GET_BY_ID: "ProductSector/{id}",
    EXIMGOOD_GET_BY_PARENTCODE: "ProductSector/of/{id}",

    // BUSINESS ADMS UNIT TYPE
    BUSINESSADMSUNITTYPE_LIST: 'BusinessAdmstrUnitType',
    BUSINESSADMSUNITTYPE_SEARCH: "BusinessAdmstrUnitType?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    BUSINESSADMSUNITTYPE_DETAIL: 'BusinessAdmstrUnitType/{id}',
    BUSINESSADMSUNITTYPE_CREATE: "BusinessAdmstrUnitType",
    BUSINESSADMSUNITTYPE_UPDATE: "BusinessAdmstrUnitType/{id}",
    BUSINESSADMSUNITTYPE_DELETE: "BusinessAdmstrUnitType/{id}",

    // INS TRADE SECTOR
    INSTRADESECTOR_LIST: 'InsTradeSector',
    INSTRADESECTOR_SEARCH: "InsTradeSector?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    INSTRADESECTOR_DETAIL: 'InsTradeSector/{id}',
    INSTRADESECTOR_CREATE: "InsTradeSector",
    INSTRADESECTOR_UPDATE: "InsTradeSector/{id}",
    INSTRADESECTOR_DELETE: "InsTradeSector/{id}",

    // INS TRADE TARGET
    INSTRADETARGET_LIST: 'InsTradeTarget',
    INSTRADETARGET_SEARCH: "InsTradeTarget?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    INSTRADETARGET_CREATE: "InsTradeTarget",
    INSTRADETARGET_UPDATE: "InsTradeTarget/{id}",
    INSTRADETARGET_DELETE: "InsTradeTarget/{id}",
    INSTRADETARGET_GET_BY_ID: "InsTradeTarget/{id}",
    INSTRADETARGET_GET_BY_PARENTCODE: "InsTradeTarget/of/{id}",

    // EXIMSERVICE
    EXIMSERVICE_LIST: 'ExImService',
    EXIMSERVICE_SEARCH: "ExImService?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    EXIMSERVICE_CREATE: "ExImService",
    EXIMSERVICE_UPDATE: "ExImService/{id}",
    EXIMSERVICE_DELETE: "ExImService/{id}",
    EXIMSERVICE_GET_BY_ID: "ExImService/{id}",
    EXIMSERVICE_GET_BY_PARENTCODE: "ExImService/of/{id}",

    // PRICESTABILIZEDGOOD
    PRICESTABILIZEDGOOD_LIST: 'PriceStabilizedGood',
    PRICESTABILIZEDGOOD_SEARCH: "PriceStabilizedGood?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    PRICESTABILIZEDGOOD_CREATE: "PriceStabilizedGood",
    PRICESTABILIZEDGOOD_UPDATE: "PriceStabilizedGood/{id}",
    PRICESTABILIZEDGOOD_DELETE: "PriceStabilizedGood/{id}",
    PRICESTABILIZEDGOOD_GET_BY_ID: "PriceStabilizedGood/{id}",

    // UNIT
    UNIT_LIST: 'Unit',
    UNIT_SEARCH: "Unit?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    UNIT_CREATE: "Unit",
    UNIT_UPDATE: "Unit/{id}",
    UNIT_DELETE: "Unit/{id}",
    UNIT_GET_BY_ID: "Unit/{id}"
}
