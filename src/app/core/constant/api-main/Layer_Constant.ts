export const LayerConstant = {
    LAYER_GET_LIST_DATA: '{layer_code}/{layer_subCode}?searchKey={searchKey}',
    LAYER_GET_LIST_DATA_BY_CODE: '{layer_code}/{layer_subCode}?code={code}',
    LAYER_GET_LIST_DATA_BY_GROUP_CODE: '{layer_code}/{layer_subCode}/groupByCode?code={code}&searchKey={searchKey}',
    LAYER_GET_LIST_PAGING_DATA: '{layer_code}/{layer_subCode}/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&es=99',
    LAYER_DETAIL_DATA: '{layer_code}/{layer_subCode}/{data_id}',
    LAYER_CREATE_DATA: '{layer_code}/{layer_subCode}',
    LAYER_UPDATE_DATA: '{layer_code}/{layer_subCode}/{data_id}',
    LAYER_DELETE_DATA: '{layer_code}/{layer_subCode}/{data_id}',
    LAYER_IMPORT_DATA: '{layer_code}/{layer_subCode}/importExcel',
    LAYER_EXPORT_DATA: '{layer_code}/{layer_subCode}/exportExcel?searchKey={searchKey}',

    LINK_TABLE_GET_LIST_BY_CODE: '{table_code}/byCode/{code}',
    ENTERPRISE_DPI_GET_DETAIL_BY_CODE: 'EnterprisesDPI/byCode/{code}',
    ENTERPRISE_DPI_GET_DETAIL_BY_ID: 'EnterprisesDPI/{id}',
    ENTERPRISE_DPI_AUTO_GROUPING: 'EnterprisesDPI/Grouping',

    FIELDS_GET_DROPDOWN: '{code}/{parent_id}',

    LAYER_GET_ALL_FIELDS: 'objField', 
    LAYER_GET_FIELDS: 'objField?objClassCode={layer_code}&objClassSubCode={layer_subCode}&sortOrder=asc&sortBy=seqNum', 
    LAYER_GET_FIELDS_WITH_SEARCH: 'objField?objClassCode={layer_code}&objClassSubCode={layer_subCode}&searchKey={searchKey}&sortOrder=asc&sortBy=seqNum', 
    LAYER_GET_FIELDS_DETAILS: 'objField/{field_id}', 
    LAYER_UPDATE_FIELDS: 'objField/{field_id}',

    LAYER_LIST_GET_ALL: 'objClass?searchKey={searchKey}&funcModuleCodes={funcCode}',
    LAYER_LIST_GET_LIST: 'objClass?searchKey={searchKey}&funcModuleCodes={funcCode}&sortOrder={sort}&sortBy={sortBy}',
    LAYER_LIST_GET_LIST_BY_CODE: 'objClass?code={code}&subCode={subCode}',
    LAYER_LIST_GET_DETAIL: 'objClass/{layer_id}',
    LAYER_LIST_UPDATE: 'objClass/{layer_id}',
    LAYER_LIST_EXPORT_EXCEL: 'objClass/exportExcel',
    LAYER_LIST_BY_GROUP: 'objClass/layerGroup?searchKey={searchKey}&funcModuleCodes={funcCode}&sortOrder=asc&sortBy=Code',

    GROUP_LAYER_CRUD: 'ObjType/LayerGroup/{id}',

    LAYER_ONCLICK_GET_DATA: "indTradeData/search",
    LAYER_SEARCH_SPATIAL: "indTradeData/getByIds",
    LAYER_SEARCH_SPATIAL_EXPORT_DATA: "indTradeData/exportExcelByIds",
    LAYER_ONCLICK_GET_DATA_ZONING: "indTradePlan/search",
    LAYER_SEARCH_SPATIAL_ZONING: "indTradePlan/getByIds",
    LAYER_SEARCH_SPATIAL_EXPORT_DATA_ZONING: "indTradePlan/exportExcelByIds",
    LAYER_SEARCH_SPATIAL_ZONING_GET_RESULT: "indTradePlan/getResult",

    BASE_ENT_GET_LIST: "baseEnt?objClassCode={layer_code}&objClassSubCode={layer_subCode}&sortOrder=asc&sortBy=name",
    BASE_ENT_GET_LIST_PAGING: "baseEnt/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    BASE_ENT_GET_DETAIL: "baseEnt/{id}",
    BASE_ENT_GET_DETAIL_BY_CODE: "baseEnt/code/{code}",
    BASE_ENT_EXPORT_EXCEL: "baseEnt/exportExcel",
}
