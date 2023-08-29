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
