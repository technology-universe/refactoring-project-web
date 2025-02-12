export const DynamicConstant = {
  LIST_OBJECT:
    'DynamicObj?sortBy={sortBy}&sortOrder={sortOrder}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}&searchKey={searchKey}',
  LIST_OBJECT_BY_LIST_ID: 'DynamicObj/byIds',
  LIST_OBJECT_GROUP_BY_PARENT_OBJECT_CLASS_CODE:
    'DynamicObj/byCode/{parentObjectClassCode}?sortBy={sortBy}&sortOrder={sortOrder}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}&searchKey={searchKey}',
  LIST_PAGING_OBJECT:
    'DynamicObj/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortBy={sortBy}&sortOrder={sortOrder}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}&searchKey={searchKey}',
  CRUD_OBJECT:
    'DynamicObj/{id}?objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}',
  EXPORT_OBJECT: 'DynamicObj/exportExcel?objClassCode={objClassCode}&searchKey={searchKey}',
  EXPORT_OBJECT_BY_LIST_ID: 'DynamicObj/exportExcelByIds',
  IMPORT_OBJECT: 'DynamicObj/importExcel?objClassCode={objClassCode}',
  EXPORT_OBJECT_TEMPLATE:
    'DynamicObj/exportExcelTemplate?objClassCode={objClassCode}',

  LIST_PAGING_OBJECT_FIELD:
    'DynObjField/listpaging?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}',
  LIST_PAGING_OBJECT_FIELD_BY_CODE:
    'DynObjField/byCode?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}&level={level}',
  LIST_OBJECT_FIELD:
    'DynObjField?sortBy={sortBy}&sortOrder={sortOrder}&objClassCode={objClassCode}&objClassSubCode={objClassSubCode}&funcModuleCodes={funcModuleCodes}',
  CRUD_OBJECT_FIELD: 'DynObjField',

  LIST_PAGING_VIEW_OBJECT_FIELD:
    'DynViewObjField/listpaging?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&objClassCode={objClassCode}',
  LIST_PAGING_VIEW_OBJECT_FIELD_BY_CODE:
    'DynViewObjField/byCode?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&objClassCode={objClassCode}&level={level}',
  GET_LIST_VIEW_OBJECT_FIELD:
    'DynViewObjField?sortBy={sortBy}&sortOrder={sortOrder}&objClassCode={objClassCode}&enable={enable}',
  CRUD_VIEW_OBJECT_FIELD: 'DynViewObjField',

  LIST_PAGING_OBJECT_CLASS:
    'DynObjClass/listpaging?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&code={code}&subCode={subCode}&funcModuleCodes={funcModuleCodes}',
  LIST_PAGING_OBJECT_CLASS_BY_CODE:
    'DynObjClass/byCode?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&code={code}&subCode={subCode}&funcModuleCodes={funcModuleCodes}',
  LIST_OBJECT_CLASS:
    'DynObjClass?sortBy={sortBy}&sortOrder={sortOrder}&code={code}&subCode={subCode}&funcModuleCodes={funcModuleCodes}&searchKey={searchKey}',
  LIST_OBJECT_CLASS_BY_PARENT_CODE:
    'DynObjClass?sortBy={sortBy}&sortOrder={sortOrder}&parentObjClassCode={parentObjClassCode}&tableStatus={tableStatus}',
  LIST_OBJECT_CLASS_BY_GROUP:
    'DynObjClass/layerGroup?sortBy={sortBy}&sortOrder={sortOrder}&code={code}&subCode={subCode}&funcModuleCodes={funcModuleCodes}',
  CRUD_OBJECT_CLASS: 'DynObjClass',

  LIST_PAGING_VIEW_OBJECT_CLASS:
    'DynViewObjClass/listpaging?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&code={code}',
  LIST_PAGING_VIEW_OBJECT_CLASS_BY_CODE:
    'DynViewObjClass/byCode?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}&pageIndex={pageIndex}&pageSize={pageSize}&code={code}',
  LIST_VIEW_OBJECT_CLASS:
    'DynViewObjClass?sortBy={sortBy}&sortOrder={sortOrder}&code={code}&enable={enable}',
  CRUD_VIEW_OBJECT_CLASS: 'DynViewObjClass',

  LIST_OPERATOR:
    'DynOperator?sortBy={sortBy}&sortOrder={sortOrder}&dataType={dataType}',

  STATISTIC: 'DynamicReport/Statistic',
};
