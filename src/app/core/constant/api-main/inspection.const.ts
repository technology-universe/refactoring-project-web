export const InspectionConstant = { 
    //INSPECTION TEAM 
    LIST_INSPECTION_TEAM: "InspectionTeam",
    LIST_INSPECTION_TEAM_BY_CODE: "InspectionTeam/byCode/{code}",
    LIST_PAGING_INSPECTION_TEAM: "InspectionTeam/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_TEAM: "InspectionTeam/{id}",
    EXPORTEXCEL_INSPECTION_TEAM: "InspectionTeam/exportExcel?foundedYear={foundedYear}&fieldsCode={fieldsCode}",

    //INSPECTION PLAN 
    LIST_INSPECTION_PLAN: "InspectionPlan?fieldsCode={fieldsCode}&year={year}",
    LIST_PAGING_INSPECTION_PLAN: "InspectionPlan/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&year={year}",
    CRUD_INSPECTION_PLAN: "InspectionPlan/{id}",
    DOWNLOADFILE_INSPECTION: "BaseEnt/exportExcel/byids",
    IMPORTEXCEL_INSPECTION_PLAN: "InspectionPlan/importExcel",
    EXPORTEXCEL_INSPECTION_PLAN: "InspectionPlan/exportExcel?Year={foundedYear}&fieldsCode={fieldsCode}&targetCode={targetCode}",
    
    EXPORTEXCEL_INSPECTION_MANAGEMENT: "Inspection/exportExcel?isDetail={isDetail}",

    LIST_INSPECTION_PLAN_DOC: "InspectionPlanDoc",
    GET_INSPECTION_PLAN_DOC_BY_ID: "InspectionPlanDoc/{id}",
    CRUD_INSPECTION_PLAN_DOC: "InspectionPlanDoc/{id}",
    CRUD_INSPECTION_PLAN_DOC_BY_CODE: "InspectionPlanDoc?inspectionPlanCode={inspectionPlanCode}&fileType={fileType}",
    LIST_INSPECTION_DOC: "InspectionDoc",
    CRUD_INSPECTION_DOC: "InspectionDoc?inspectionCode={inspectionCode}",
    LIST_INSPECTION_SCOPE: "ObjType/byObjClass/InspectionScope",
}

export const InspectionConstantV2 = {
    //INSPECTION V2 
    LIST_INSPECTION: "InspectionV2",
    LIST_INSPECTION_BY_CODE: "InspectionV2/byCode/{code}",
    LIST_PAGING_INSPECTION: "InspectionV2/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION: "InspectionV2/{id}",

    //COMBOBOX
    INSPECTION_COMBOBOX:"{objclassCode}/comboBox?sortBy=code&sortOrder=asc",

    //INSPECTION SPECIALIZATION OBJECT V2 
    LIST_INSPECTION_SPECIALIZATION_OBJECT: "InsSpecObject?sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_SPECIALIZATION_OBJECT: "InsSpecObject/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_SPECIALIZATION_OBJECT: "InsSpecObject/{id}",
    CRUD_INSPECTION_SPECIALIZATION_OBJECT_OBJCLASS: "InspSpecObjectObjClass/{id}",

    //INSPECTION ADMINISTRATIVE OBJECT V2 
    LIST_INSPECTION_ADMINISTRATIVE_OBJECT: "InspAdmObject?sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_ADMINISTRATIVE_OBJECT: "InspAdmObject/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_ADMINISTRATIVE_OBJECT: "InspAdmObject/{id}",

    //INSPECTION TEAM 
    LIST_INSPECTION_TEAM_V2: "InspectionTeamV2",
    LIST_INSPECTION_TEAM_BY_CODE: "InspectionTeamV2/byCode/{code}",
    LIST_PAGING_INSPECTION_TEAM_V2: "InspectionTeamV2/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_TEAM_V2: "InspectionTeamV2/{id}",
    //INSPECTION PLAN 
    LIST_INSPECTION_PLAN: "InspectionPlanV2?fieldsCode={fieldsCode}&year={year}",
    LIST_PAGING_INSPECTION_PLAN: "InspectionPlanV2/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&year={year}",
    CRUD_INSPECTION_PLAN: "InspectionPlanV2/{id}",
    DOWNLOADFILE_INSPECTION: "BaseEnt/exportExcel/byids",
    EXPORTEXCEL_INSPECTION_PLAN: "InspectionPlanV2/exportExcel",

    LIST_INSPECTION_PLAN_DOC: "InspectionPlanDoc",
    CRUD_INSPECTION_PLAN_DOC: "InspectionPlanDoc?inspectionPlanCode={inspectionPlanCode}",
    LIST_INSPECTION_DOC: "InspectionDoc",
    CRUD_INSPECTION_DOC: "InspectionDoc?inspectionCode={inspectionCode}",
    LIST_INSPECTION_SCOPE: "ObjType/byObjClass/InspectionScope",

    // USER
    LIST_USER_TYPE: "ObjType/byObjClass/{objClassCode}",

    // INSPECTION FIELD
    LIST_INSPECTION_FIELD: "InspectionField",
    LIST_PAGING_INSPECTION_FIELD: "InspectionField/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_FIELD: "InspectionField/{id}",

    // INSPECTION TEAM DIARY
    LIST_INSPECTION_DIARY: "InspectionTeamDiary",
    LIST_PAGING_INSPECTION_DIARY: "InspectionTeamDiary/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_DIARY: "InspectionTeamDiary/{id}",
    LIST_PAGING_INSPECTION_DIARY_BY_TEAM: "InspectionTeamDiary/InspectionTeam/listPaging/{inspectionTeamId}?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    EXPORT_INSPECTION_DIARY: "InspectionTeamDiary/exportDiary/{inspectionTeamId}",

    LIST_INSPECTION_TEAM_ACTIVITY_SUPERVISION: "InspectionTeamActivitySupervision?inspectionTeamId={inspectionTeamId}",
    LIST_PAGING_INSPECTION_TEAM_ACTIVITY_SUPERVISION: "InspectionTeamActivitySupervision/listPaging?inspectionTeamId={inspectionTeamId}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_TEAM_ACTIVITY_SUPERVISION: "InspectionTeamActivitySupervision/{id}",
    EXPORT_INSPECTION_ACTIVITY_SUPERVISION : "InspectionTeamActivitySupervision/exportReport/{id}",

    LIST_INSPECTION_TEAM_MEMBER_DIARY_GROUPBY_SEQ_NUM: "InspectionTeamMemberDiary/groupbySeqNum?inspectionTeamId={inspectionTeamId}",
    LIST_PAGING_INSPECTION_TEAM_MEMBER_DIARY_GROUPBY_SEQ_NUM: "InspectionTeamMemberDiary/listPaging/groupbySeqNum?inspectionTeamId={inspectionTeamId}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    EXPORT_INSPECTION_TEAM_MEMBER_DIARY: "InspectionTeamMemberDiary/exportDiary?inspectionTeamId={inspectionTeamId}&seqNum={seqNum}",
    
    LIST_INSPECTION_SUPERVISOR_DIARY_GROUPBY_SEQ_NUM: "InspectionSupervisorDiary/groupbySeqNum?inspectionTeamActivitySupervisionId={id}",
    LIST_PAGING_INSPECTION_SUPERVISOR_DIARY_GROUPBY_SEQ_NUM: "InspectionSupervisorDiary/listPaging/groupbySeqNum?inspectionTeamActivitySupervisionId={id}&pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",

    LIST_INSPECTION_TEAM_DEADLINE_DIARY: "InspectionTeamDeadlineDiary?sortBy={sortBy}&sortOrder={sortOrder}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_TEAM_DEADLINE_DIARY: "InspectionTeamDeadlineDiary/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    EXPORT_INSPECTION_TEAM_DEADLINE_DIARY: "InspectionTeamDeadlineDiary/exportDiary/{id}",

    LIST_INSPECTION_RESULT: "inspectionResult?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_RESULT: "inspectionResult/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_RESULT: "inspectionResult/{id}",

    LIST_INSPECTION_HANDLE_VIOLATION: "inspectionHandleViolation?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_HANDLE_VIOLATION: "inspectionHandleViolation/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_HANDLE_VIOLATION: "inspectionHandleViolation/{id}",

    LIST_INSPECTION_RESULT_DOC: "InspectionResultDoc?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_RESULT_DOC: "InspectionResultDoc/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_RESULT_DOC: "InspectionResultDoc/{id}",

    LIST_INSPECTION_CRIMINAL_SIGN: "InspectionCriminalSign?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_CRIMINAL_SIGN: "InspectionCriminalSign/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_CRIMINAL_SIGN: "InspectionCriminalSign/{id}",

    LIST_INSPECTION_DISCIPLINE: "InspectionDiscipline?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_DISCIPLINE: "InspectionDiscipline/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_DISCIPLINE: "InspectionDiscipline/{id}",

    LIST_INSPECTION_ACTIVITY_SUPERVISION_REPORT: "InspectionTeamActivitySupervisionReport?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_ACTIVITY_SUPERVISION_REPORT: "InspectionTeamActivitySupervisionReport/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_ACTIVITY_SUPERVISION_REPORT: "InspectionTeamActivitySupervisionReport/{id}",
    EXPORT_INSPECTION_ACTIVITY_SUPERVISION_REPORT : "InspectionTeamActivitySupervisionReport/exportReport/{id}",

    LIST_INSPECTION_ACTIVITY_SUPERVISION_RESULT: "InspectionTeamActivitySupervisionResult?sortBy={sortBy}&sortOrder={sort}&searchKey={searchKey}",
    LIST_PAGING_INSPECTION_ACTIVITY_SUPERVISION_RESULT: "InspectionTeamActivitySupervisionResult/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_ACTIVITY_SUPERVISION_RESULT: "InspectionTeamActivitySupervisionResult/{id}",
    GET_BY_INSPECTION_ACTIVITY_SUPERVISION_RESULT: "InspectionTeamActivitySupervisionResult/bySupervisionId/{supervisionId}",
    EXPORT_INSPECTION_ACTIVITY_SUPERVISION_RESULT : "InspectionTeamActivitySupervisionResult/exportReport/{id}",

    INSPECTION_STATISTIC: "InspectionStatistic/statistic?fieldsCode={fieldsCode}&timeType={timeType}&year={year}&inspectionTypeCode={inspectionTypeCode}&statisticType={statisticType}"
}
