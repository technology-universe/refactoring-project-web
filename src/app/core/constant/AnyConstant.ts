export const TTL = {
    TOKEN: 1000*60*60*8,
    DEVICEID: 1000*60*60*24*30,
    DICTIONARY: 1000*60*60*24,
    SESSION: 1000*60*60*24
}

export const Constant = {
    UNKNOWN_IMG_URL: "assets/images/icons/unknown_user.jpg",
    DEFAULT_ROLES: ['ADMIN', 'OPERATOR', 'LGSP'],
    APPLIES_NULL_EDIT_USER_FIELDS: ["avatarUrl", "phone", "address", "birthday", "gender", "secondPhone"],
    APPLIES_NULL_EDIT_USER_FIELDS_FOR_ADMIN: ["avatarUrl", "phone", "address", "birthday", "gender", "secondPhone", "department", "position"],
}

export const CacheConst = { 
    DEVICE_ID: "device:id",
    USER_TOKEN: "token",
    USER_TOKEN_SSO: "tokenSSO",
    USER_TOKEN_SSO_ID: "tokenSSO:id",
    USER_DETAIL: "user:detail",
    USER_ID: "user_id",
    USER_AREA: "user_area",
    DOMAIN_ID: "domain_id",
    DOMAIN_NAME: "domain_name",
    PROVINCE_ID: "province_id",
    BOUNDARY_PARAMS: "boundary_params",
    USER_IMAGE: "user:image_url",
    USER_SESSION: "user:sessions",
    RESETPASS_MAIL: "repass:mail",
    SIDEBAR_COLLAPSED: "sidebar:collapsed",
    DICTIONARY_FIELDS: "dictionary:fields",
    IS_FIRST: "isFirst",
    IS_AGREE: "isAgree",
    IS_AGREE_NEW: "isAgreeNew",
}

export const LocalStorageKey = {
    DATA_GEO_POINT_KEY: "DATA_GEO_POINT_KEY",
    PREVIOUS_URL_GEO_POINT_KEY: "PREVIOUS_URL_GEO_POINT_KEY",
}