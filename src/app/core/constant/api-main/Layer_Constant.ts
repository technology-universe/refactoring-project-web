export const LayerConstant = {
    LAYER_GET_LIST_DATA: '{layer_code}?searchKey={searchKey}',
    LAYER_GET_LIST_PAGING_DATA: '{layer_code}/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    LAYER_DETAIL_DATA: '{layer_code}/{data_id}',
    LAYER_CREATE_DATA: '{layer_code}',
    LAYER_UPDATE_DATA: '{layer_code}/{data_id}',
    LAYER_DELETE_DATA: '{layer_code}/{data_id}',
    LAYER_IMPORT_DATA: '{layer_code}/importExcel',
    LAYER_EXPORT_DATA: '{layer_code}/exportExcel',

    LAYER_GET_FIELDS: 'objField/{layer_id}', 
    LAYER_UPDATE_FIELDS: 'objField/{layer_id}',

    LAYER_LIST_GET_ALL: 'objClass',
    LAYER_LIST_GET_DETAIL: 'objClass/{layer_id}',
    LAYER_LIST_UPDATE: 'objClass/{layer_id}',
    LAYER_LIST_EXPORT_EXCEL: 'objClass/exportExcel',

    LAYER_ONCLICK_GET_DATA: "indTradeData/search"

}
