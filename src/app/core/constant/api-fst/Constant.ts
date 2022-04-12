export const FSTConstant = {
    //Survey Plan
    LIST_SURVEY: 'FSTSurvey?searchKey={searchKey}',
    LIST_PAGING_SURVEY: 'FSTSurvey/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_SURVEY: 'FSTSurvey/{id}',
    LAYER_LIST_GET_SURVEY: 'FSTSurvey?sortBy=name&sortOrder=asc&searchKey={searchKey}&objClassCode={layer_code}&statusCode={statusCode}&es=0',
    LAYER_LIST_GET_SURVEYOR: 'FSTSurveyor?sortBy=name&sortOrder=asc&searchKey={searchKey}&surveyCode={surveyCode}&userId={userId}&es=0',
    LAYER_LIST_GET_SURVEYPOINT: 'FSTPlace?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&surveyorId={surveyorId}&surveyCode={surveyCode}&objClassCode={layerCode}&objClassSubCode={layerSubCode}',
    LAYER_PAGE_LIST_GET_SURVEYPOINT: 'FSTPlace/listPaging?pageIndex={pageIndex}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&surveyorId={surveyorId}&surveyCode={surveyCode}&objClassCode={layerCode}&objClassSubCode={layerSubCode}',
    LAYER_LIST_GET_DETAIL_POINT: 'FSTPlace/{id}',
    SURVEY_GET_LIST_IMAGE: "FSTImage?sortBy={sortBy}&sortOrder={sortOrder}&placeId={placeId}&imageTypeCode={imageTypeCode}",
    SURVEY_GET_LIST_IMAGE_WITHOUT_SORT: "FSTImage?placeId={placeId}&imageTypeCode={imageTypeCode}",
}