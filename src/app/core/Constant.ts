export const Constant = {
    //auth
    AUTH_USER_LOGIN: 'user/login',
    AUTH_USER_REGISTER: 'user/register',

    //projects
    PROJECT_GET_ALL: 'project/selectallbyuserID',
    PROJECT_CREATE: 'project/create?proj_name={proj_name}',
    PROJECT_RENAME: 'project/update',
    PROJECT_SHUTDOWN: 'project/shutdown?proj_id={proj_id}',
    PROJECT_MIGRATE: 'project/migrate?proj_id={proj_id}',
    PROJECT_DELETE: 'project/delete?proj_id={proj_id}',
    PROJECT_GET_LAST: 'user/getlastproject?user_id={USER_ID}',
    PROJECT_SET_LAST: 'user/setlastproject?user_id={USER_ID}&project_id={PROJ_ID}',


    //credential
    CREDENTIAL_GET_ALL: 'key/byproj/{proj_id}',
    CREDENTIAL_CREATE: 'key/create',
    CREDENTIAL_ACTION: 'key/action', //update, delele, enable, disable
    CREDENTIAL_RESTRICT: 'key/restrict',
    PROJECT_GET_API_ENABLE : 'project/apiserenable/{proj_id}',
    REGENERATE_KEY : 'key/regenerate',

    //metrics
    METRICS: 'metric/list',
    METRICS_ALL :"metric/getall",

    //user - api-service
    APISER_GET_GROUP : "services/api-group",
    APISER_FOLLOW_GROUPID : "services/api-by-groupid?groupID={group_id}",
    APISER_ENABLE : "project/enableservice",
    APISER_DISABLE: "project/disableservice",
    APISER_BY_PROJ : "project/apienablefollowgroup",

    //admin - group api-ser
    GET_ALL_GROUP:"library/groups",
    GET_GROUP_DETAIL: "library/group/{group_id}",
    EDIT_GROUP: "library/group",
    ADD_GROUP: "library/group",
    DELETE_GROUP: "library/group/{group_id}",
    GET_SERVICE_BYGROUP: "library/apiservice/bygroup/{group_id}",

    //admin - api-ser
    GET_ALL_SERVICE:"library/apiservices",
    GET_SERVICE_DETAIL: "library/apiservice/{id}",
    EDIT_SERVICE:"library/apiservice",
    ADD_SERVICE: "library/apiservice",
    DELETE_SERVICE:"library/apiservice/{id}",
}

export const Credentials = {
    ALL: 2,
    ACTIVE: 1,
    INACTIVE: 0,
    RESTRICT: 3,
    UNRESTRICT: 4,
}
