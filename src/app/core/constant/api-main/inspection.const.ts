export const InspectionConstant = { 
    //INSPECTION TEAM 
    LIST_INSPECTION_TEAM: "InspectionTeam",
    LIST_INSPECTION_TEAM_BY_CODE: "InspectionTeam/byCode/{code}",
    LIST_PAGING_INSPECTION_TEAM: "InspectionTeam/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}",
    CRUD_INSPECTION_TEAM: "InspectionTeam/{id}",
    //INSPECTION PLAN 
    LIST_INSPECTION_PLAN: "InspectionPlan",
    LIST_PAGING_INSPECTION_PLAN: "InspectionPlan/listPaging?pageIndex={page}&pageSize={pageSize}&sortOrder={sort}&sortBy={sortBy}&searchKey={searchKey}&year={year}&fieldsCode={fieldsCode}",
    CRUD_INSPECTION_PLAN: "InspectionPlan/{id}",

    LIST_INSPECTION_PLAN_DOC: "InspectionPlanDoc",
    CRUD_INSPECTION_PLAN_DOC: "InspectionPlanDoc?inspectionPlanCode={inspectionPlanCode}",
    LIST_INSPECTION_DOC: "InspectionDoc",
    CRUD_INSPECTION_DOC: "InspectionDoc?inspectionCode={inspectionCode}",
}
