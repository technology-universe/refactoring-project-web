export const FSTConstant = {
    //Survey Plan
    LIST_SURVEY: 'FSTSurvey?searchKey={searchKey}',
    LIST_PAGING_SURVEY: 'FSTSurvey/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_SURVEY: 'FSTSurvey/{id}',
    LAYER_LIST_GET_SURVEY: 'FSTSurvey?sortBy=name&sortOrder=asc&searchKey={searchKey}&objClassCode={layer_code}&statusCode={statusCodes}&es=0',
    CREATE_SURVEYOR: 'FSTSurveyor',
    CRUD_SURVEYOR: 'FSTSurveyor/{id}',
    LAYER_LIST_GET_SURVEYOR: 'FSTSurveyor?sortBy=name&sortOrder=asc&searchKey={searchKey}&surveyCode={surveyCode}&es=0',
    LAYER_LIST_GET_SURVEYPOINT: 'FSTPlace',
    LAYER_PAGE_LIST_GET_SURVEYPOINT: 'FSTPlace/listPaging',
    LAYER_LIST_GET_DETAIL_POINT: 'FSTPlace/{id}',
    LIST_POINT_TRACKING: 'FSTTracking',
    SURVEY_GET_LIST_IMAGE: "FSTImage?sortBy={sortBy}&sortOrder={sortOrder}&placeId={placeId}&imageTypeCode={imageTypeCode}",
    SURVEY_GET_LIST_IMAGE_WITHOUT_SORT: "FSTImage?placeId={placeId}&imageTypeCode={imageTypeCode}",
    CREATE_SURVEY_PLACE: 'FSTPlace',
    LIST_PAGING_SURVEY_PLACE: 'FSTPlace/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&surveyCode={surveyCode}',
    CRUD_SURVEY_PLACE: 'FSTPlace/{id}'
}