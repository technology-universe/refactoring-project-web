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
    FCM_TOEKN: "fcmToken",
    DEVICE_ID: "device_id",
    USER_TOKEN: "token",
    USER_TOKEN_SSO: "tokenSSO",
    USER_TOKEN_SSO_ID: "tokenSSO_id",
    USER_DETAIL: "user_detail",
    USER_ID: "user_id",
    USER_AREA: "user_area",
    USER_FEATURE: "user_feature",
    DOMAIN_ID: "domain_id",
    DOMAIN_NAME: "domain_name",
    SYSTEM_DOMAIN_ID: "system_domain_id",
    PROVINCE_ID: "province_id",
    BOUNDARY_PARAMS: "boundary_params",
    USER_IMAGE: "user_image_url",
    USER_SESSION: "user_sessions",
    RESETPASS_MAIL: "repass_mail",
    SIDEBAR_COLLAPSED: "sidebar_collapsed",
    DICTIONARY_FIELDS: "dictionary_fields",
    IS_FIRST: "is_first",
    IS_AGREE: "is_agree",
    IS_AGREE_NEW: "is_agree_new",
}

export const LocalStorageKey = {
    DATA_GEO_POINT_KEY: "DATA_GEO_POINT_KEY",
    PREVIOUS_URL_GEO_POINT_KEY: "PREVIOUS_URL_GEO_POINT_KEY",
}