export const Constant = {
  // ReceivingCitizens02XLDDoc
  RECEIVING_CITIZENS_02_XLD_DOC_LIST_PAGING:
    'ReceivingCitizens02XLDDoc/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
  RECEIVING_CITIZENS_02_XLD_DOC_LIST:
    'ReceivingCitizens02XLDDoc?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
  RECEIVING_CITIZENS_02_XLD_DOC_CRUD: 'ReceivingCitizens02XLDDoc/{id}',

  // ReceivingCitizens02XLDData
  RECEIVING_CITIZENS_02_XLD_DATA_LIST_PAGING:
    'ReceivingCitizens02XLDData/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
  RECEIVING_CITIZENS_02_XLD_DATA_LIST:
    'ReceivingCitizens02XLDData?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
  RECEIVING_CITIZENS_02_XLD_DATA_CRUD: 'ReceivingCitizens02XLDData/{id}',

  // ReceivingCitizens02XLDReport
  RECEIVING_CITIZENS_02_XLD_REPORT: 'ReceivingCitizens02XLD?doc={doc}',

  //RECEIVING CITIZENS COMPOSITE
  COMPOSITE_LIST_PAGING:
    'ReceivingCitizensComposite/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
  COMPOSITE_CRUD: 'ReceivingCitizensComposite/{id}',
  CASENUMBER_CRUD: 'ReceivingCitizensCaseNumber/{id}',
  GROUPPEOPLE_CRUD: 'ReceivingCitizensGroupPeople/{id}',
  RESULT_CRUD: 'ReceivingCitizensResult/{id}',
  MEET_CRUD: 'ReceivingCitizensMeet/{id}',
  COMPOSITE_EXPORT: 'ReceivingCitizensComposite?id={docId}',
};
