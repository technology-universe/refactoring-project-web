export const BusiProcConstant = {
    // Lĩnh vực
    LIST_ADMSTR_PROCED_SECTOR: 'AdmstrProcedSector?searchKey={searchKey}',
    LIST_PAGING_ADMSTR_PROCED_SECTOR: 'AdmstrProcedSector/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_ADMSTR_PROCED_SECTOR: 'AdmstrProcedSector/{id}',
    // Thủ tục hành chính
    LIST_ADMSTR_PROCED: 'AdmstrProced?searchKey={searchKey}',
    LIST_ADMSTR_PROCED_BY_ADMSTR_PROCED_SECTOR_ID: 'AdmstrProced?admstrProcedSectorId={admstrProcedSectorId}',
    LIST_PAGING_ADMSTR_PROCED: 'AdmstrProced/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    LIST_DOC_ASSIGNEE: 'User/enterprise/AdmstrProcedId/{admstrProcedId}',
    CRUD_ADMSTR_PROCED: 'AdmstrProced/{id}',
    // Quy trình nghiệp vụ
    LIST_PROC: 'PBProcess?searchKey={searchKey}&admstrProcedSectorId={admstrProcedSectorId}&admstrProcedId={admstrProcedId}',
    LIST_PAGING_PROC: 'PBProcess/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC: 'PBProcess/{id}',
    // Bước cơ bản trong quy trình nghiệp vụ
    LIST_BASE_STEP: 'PBBaseStep?searchKey={searchKey}&sortOrder={sort}&sortBy={sortBy}',
    LIST_PAGING_BASE_STEP: 'PBBaseStep/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_BASE_STEP: 'PBBaseStep/{id}',
    // Bước tổng hợp trong quy trình nghiệp vụ
    LIST_PROC_STEP: 'PBProcStep?admstrProcedSectorId={admstrProcedSectorId}&admstrProcedId={admstrProcedId}&searchKey={searchKey}&sortOrder=asc&sortBy=seqNum',
    LIST_PAGING_PROC_STEP: 'PBProcStep/listPaging?admstrProcedSectorId={admstrProcedSectorId}&admstrProcedId={admstrProcedId}&pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC_STEP: 'PBProcStep/{id}',
    // Liên kế bước tổng hợp
    LIST_PROC_STEP_LINK: 'PBProcStepLink?admstrProcedSectorId={admstrProcedSectorId}&admstrProcedId={admstrProcedId}&searchKey={searchKey}',
    LIST_PAGING_PROC_STEP_LINK: 'PBProcStepLink/listPaging?admstrProcedSectorId={admstrProcedSectorId}&admstrProcedId={admstrProcedId}&pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    SAVE_PROC_STEP_LINK: 'PBProcStepLink/save',
    // Cấu hình nhóm quyền nhận hồ sơ trong bước tổng hợp của quy trình nghiệp vụ
    LIST_PROC_STEP_RCPT_PERM_GROUP: 'PBProcStepRcptPermGroup?searchKey={searchKey}',
    LIST_PAGING_PROC_STEP_RCPT_PERM_GROUP: 'PBProcStepRcptPermGroup/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC_STEP_RCPT_PERM_GROUP: 'PBProcStepRcptPermGroup/{id}',
    // Cấu hình người nhận hồ sơ trong bước tổng hợp của quy trình nghiệp vụ
    LIST_PROC_STEP_RCPT_USER: 'PBProcStepRcptUser?searchKey={searchKey}',
    LIST_PAGING_PROC_STEP_RCPT_USER: 'PBProcStepRcptUser/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC_STEP_RCPT_USER: 'PBProcStepRcptUser/{id}',
    // Tiêu chí thẩm định
    LIST_CRITERIA: 'PBCriteria?admstrProcedSectorId={admstrProcedSectorId}&parentId={parentId}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
    LIST_PAGING_CRITERIA: 'PBCriteria​/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&admstrProcedSectorId={admstrProcedSectorId}&parentId={parentId}',
    CRUD_CRITERIA: 'PBCriteria/{id}',
    // Loại tiêu chí thẩm định
    LIST_CRITERIA_TYPE: 'PBCriteriaType?searchKey={searchKey}',
    LIST_PAGING_CRITERIA_TYPE: 'PBCriteriaType/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_CRITERIA_TYPE: 'PBCriteriaType/{id}',
    // Kết quả thẩm định theo tiêu chí
    LIST_DOC_CRITERIA: 'PBDocCriteria?searchKey={searchKey}',
    LIST_PAGING_DOC_CRITERIA: 'PBDocCriteria/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_DOC_CRITERIA: 'PBDocCriteria/{id}',
    // Hồ sơ
    GET_PROMOTION_RESULT:'ObjType/byObjClass/PromotionResults',
    GET_SYNCHRONIZE:'ObjType/byObjClass/SynchronizeResult',
    LIST_PAGING_PROMOTION_RESULT: 'PromotionResult/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&prCode={prCode}&synchronizeCode={synchronizeCode}&userId={userId}',
    GET_PROMOTION_RESULT_BY_ID: 'PromotionResult//{id}',
    UPDATE_PROC_STEP_PROCESS_STATUS_DOCID: 'PBDocProcStep/{id}',
    LIST_PROC_STEP_DOCID: 'PBDocProcStep?documentId={documentId}&sortBy=assignedAt&sortOrder=desc',
    LIST_PROC_STEP_DOCID_EXCEL: 'PBDocProcStep/exportExcel?documentId={documentId}&sortBy=assignedAt&sortOrder=desc',
    LIST_BUTTON_DOC: 'PBDocProcStep?documentId={documentId}&sortBy=assignedAt&sortOrder=desc&isLatest=true',
    LIST_DOCUMENT: 'PBDocument?searchKey={searchKey}',
    LIST_DOCUMENT_PROC_STEP: 'PBDocProcStep/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortBy=code&sortOrder=desc&isLatest=true&searchKey={searchKey}',
    LIST_DOCUMENT_PROC_STEP_NO_PAGGING: 'PBDocProcStep?sortBy=code&sortOrder=desc&isLatest=true&searchKey={searchKey}',
    LIST_DOCUMENT_PROC_STEP_STATISTIC: 'PBDocProcStep/Statistic?pageIndex={pageIndex}&pageSize={pageSize}&sortBy=code&sortOrder=desc&isLatest=true&searchKey={searchKey}',

    LIST_PAGING_DOCUMENT: 'PBDocument/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    GET_LIST_APPRAISAL_RESULT: 'ObjType/byObjClass/PBAppraisalResult',
    LIST_PAGING_DOCUMENT_SIZE: 'PBDocument/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    LIST_PAGING_PROMOTION: 'Promotion/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_DOCUMENT: 'PBDocument/{id}',
    UPLOAD_PBDOCUMENT_FILE: 'PBDocument/importExcelExtension',
    PBDOCUMENT_DELETE_BY_LIST_CODE: 'PBDocument/deleteByCodes',
    PBDOCUMENT_DELETE_BY_EXCEL_FILE: 'PBDocument/deleteByExcelExtension',
    GET_PROC_STEP_BY_ID: 'PBProcStep?admstrProcedId={admstrProcedId}&admstrProcedSectorId={admstrProcedSectorId}',
    GET_PROC_STEP_LINK_BY_ID: 'PBProcStepLink?admstrProcedId={admstrProcedId}&admstrProcedSectorId={admstrProcedSectorId}',
    GET_LIST_ASSIGNEE: 'PBDocProcStep/getAssignees?nextProcStepLinkId={nextProcStepLinkId}',
    ASSIGN_DOCUMENT: 'PBDocProcStep/assign',
    PROMOTION_ASSIGN_DOCUMENT: 'PBDocProcStep/PromotionAssign',
    POST_APPRAISAL_DOCUMENT: 'PBDocCriteria',
    PUT_APPRAISAL_DOCUMENT: 'PBDocCriteria/{id}',
    UPDATE_DOCUMENT: 'PBDocument/{id}',
    GET_INFO_BY_BUSINESSCODE: '{layer}/byCode/{code}',
    GET_LIST_EFORM: 'PBProcStepEForm',



    GET_LIST_CRITERIA_FILE: 'PBAdmstrProcedCriteria?sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&admstrProcedId={admstrProcedId}',
    GET_OBJTYPE_BY_OBJCLASS: 'ObjType/byObjClass/PBActType',
    GET_APPLICANT_BY_ID: 'PBDocApplicant?documentId={id}',
    GET_ATTACHMENT_BY_FILE_TYPE: 'PBDocAttachment/listByFileType?fileType={fileType}',
    GET_ATTACHMENT_BY_ID: 'PBDocAttachment/listPaging?documentId={id}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    DOWNLOAD_ATTACHMENT_BY_ID: 'PBDocAttachment/download/{id}',
    DOWNLOAD_ATTACHMENT_BY_FILENAME: 'PBDocAttachment/{fileName}',
    DOWNLOAD_LEGAL_BY_FILENAME: 'LegalDocument/{fileName}',
    GET_LIST_CRITERIA_DOCUMENT: 'PBDocCriteria?documentId={documentId}',
    OBJTYPE_BY_OBJCLASS: 'ObjType/byObjClass/{objClass}',
    GET_FORM_OF_SUBM: 'ObjType/byObjClass/PBFormOfSubm',
    GET_ADMSTR_PROCEDSECTOR_ID: 'AdmstrProcedSector/{id}',
    GET_LIST_ADMSTRPROCED: 'AdmstrProced',

    // Tiêu chí thẩm định của thủ tục hành chính
    LIST_ADMSTR_PROCED_CRITERIA: 'PBAdmstrProcedCriteria?admstrProcedId={admstrProcedId}&criteriaId={criteriaId}&sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}',
    LIST_PAGING_ADMSTR_PROCED_CRITERIA: 'PBAdmstrProcedCriteria/listPaging?pageIndex={page}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&admstrProcedId={admstrProcedId}&criteriaId={criteriaId}',
    CRUD_ADMSTR_PROCED_CRITERIA: 'PBAdmstrProcedCriteria/{id}',
    GET_LIST_DOC_TYPE: 'ObjType/byObjClass/IdDocType',
    GET_LIST_ADMPROCEDSECTOR: 'AdmstrProcedSector',
    GET_LIST_ADMPROCEDSECTOR_OLD: 'ObjType/byObjClass/PBOldDocFileSector',
    GET_LIST_ADMPROCEDSECTOR_BY_DEPARMENT: 'PBDigitDocField',
    // Proc Step E-Form | EForm List manage
    LIST_PROC_STEP_EFORM: 'PBProcStepEForm',
    LIST_PAGING_PROC_STEP_EFORM: 'PBProcStepEForm/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC_STEP_EFORM: 'PBProcStepEForm/{id}',
    // Proc Step E-Form Detail | Design EForm
    LIST_PROC_STEP_EFORM_DETAIL: 'PBProcStepEFormDetail?procStepEFormId={procStepEFormId}',
    LOAD_INFO_PROC_STEP_EFORM_DETAIL: 'PBDocEFormData?documentId={documentId}&procStepEFormId={procStepEFormId}',
    UPLOAD_FILE_DOCUMENT_CREATE: 'PBDocumentDoc/List',
    UPLOAD_FILE_DOCUMENT_DETAIL: 'PBDocumentDoc?documentCode={documentCode}',


    EFORM_DATA: 'PBDocEFormData/many',
    CREATE_EFORM_DATA: 'PBProcStepEForm/eform/importData/{eformId}/{documentId}',
    GET_EFORM_PATH: 'PBProcStepEForm/eform/view',


    LIST_PAGING_PROC_STEP_EFORM_DETAIL: 'PBProcStepEFormDetail/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_PROC_STEP_EFORM_DETAIL: 'PBProcStepEFormDetail/{id}',
    // Doc E-Form Data | Filling EForm and Export file
    LIST_DOC_EFORM_DATA: 'PBProcStepEFormDetail',
    LIST_PAGING_DOC_EFORM_DATA: 'PBProcStepEFormDetail/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_DOC_EFORM_DATA: 'PBProcStepEFormDetail/{id}',

    CREATE_REPORT_FORM: 'ESRReportDesign/list',
    UPDATE_REPORT_FORM: 'ESRReportDesign/save',
    CREATE_REPORT_FORM_DATA: 'ESRReportData/save',
    GET_REPORT_FORM: 'ESRReportDesign?reportTemplateCode={reportTemplateCode}',
    GET_REPORT_FORM_DATA: 'ESRReportData?reportTemplateCode={reportTemplateCode}&businessCode={businessCode}',

    CRUD_REPORT_FORM_SUBMISSION: 'ESRReportSubmissions',

    ESR_REPORT_ATTACH_FILE: 'ESRReportAttachFile?reportTemplateCode={reportTemplateCode}&businessCode={businessCode}',
    ESR_UPLOAD_REPORT_ATTACH_FILE: 'ESRReportAttachFile',
    ESR_CRUD_REPORT_ATTACH_FILE: 'ESRReportAttachFile/{id}',
    ESR_CRUD_REPORT_ASSIGNMENT:'ESRReportAssignment/{id}',
    ESR_REPORT_ASSIGNMENT: 'ESRReportAssignment?reportTemplateCode={reportTemplateCode}&businessCode={businessCode}',

    // Payment
    POST_PAYMENT: 'PBDocPayment',
    PUT_PAYMENT: 'PBDocPayment/{id}',
    POST_PAYMENT_SUBMIT: 'PBDocPayment/submit',
    POST_PAYMENT_SYNC: 'PBDocPayment/getResult',
    GET_PAYMENT_RESULT: 'PBDocPayment/{id}',
    GET_ALL_PAYMENT: 'PBDocPayment',
    UPDATE_SCAN_DOCUMENT_SCAN: 'PBDocFileMapping/list',
    LIST_UPDATE_SCAN_DOCUMENT_SCAN: 'PBDocFileMapping?documentCode={documentCode}',

    // PBDocNumber
    PB_DOC_NUMBER: 'PBDocNumber',
    PB_DOC_NUMBER_BY_DOC_CODE: 'PBDocNumber?documentCode={documentCode}',
    PB_CRUD_DOC_NUMBER: 'PBDocNumber/{id}',
    PB_CONFIG_TOOL_DOC: 'PBConfigToolDoc/{userId}',
    PB_CONFIG_TOOL_DOC_CRUD: 'PBConfigToolDoc',

    // PBOfficeResult
    PB_DOCUMENT_RESULT: '/PBOfficeResult/{code}',
    PB_DOCUMENT_EGOV_RESULT: 'PBOfficeResult/egov/{code}',
    PB_LIST_DOC: 'PBDocument/createMany',

    // Violation
    LIST_VIOLATION_INSPECTIONTEAM: 'HAV_Violations',
    LIST_PAGING_VIOLATION_INSPECTIONTEAM: 'HAV_Violations/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_VIOLATION_INSPECTIONTEAM: 'HAV_Violations/{id}',

    // ViolatorAdministrative
    LIST_VIOLATOR_ADMINISTRATIVE: 'ViolatorAdministrative',
    LIST_PAGING_VIOLATOR_ADMINISTRATIVE: 'ViolatorAdministrative/listPaging?pageIndex={pageIndex}&pageSize={pageSize}&sortOrder={sortOrder}&sortBy={sortBy}&searchKey={searchKey}',
    CRUD_VIOLATOR_ADMINISTRATIVE: 'ViolatorAdministrative/{id}',

    //Promotion-management
    GET_PROMOTION_DETAIL_BY_CODE: 'PromotionDetail/{code}',

}
