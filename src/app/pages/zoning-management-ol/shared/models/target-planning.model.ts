export class TargetPlanningModel {
    id: string
    code: string
    name: string
    description: string
    note: string
    targetPlanningResult? : TargetResultModel
    parentId: string
    planningId: string
    classCode: string
}

// Model cho Trạng thái kết quả
export class ResultStatusModel {
    id?: string;
    code?: string;
    name?: string;
    objClass?: string;
    styleUI?: string;
}
export class UserModel {
    id?: string;
    firstName?: string;
    lastName?: string;
}
// Model chính cho Target Result
export class TargetResultModel {
    id?: string;
    resultSummary?: string;          // Tóm tắt kết quả
    note?: string;                    // Ghi chú
    evaluator?: string;               // Người đánh giá
    evaluatedAt?: string;             // Ngày đánh giá (format: YYYY-MM-DD)
    targetPlanningId?: string;        // ID của tiêu chí (dùng khi create/update)
    resultStatusId?: string;          // ID của trạng thái (dùng khi create/update)
    userId?: string;
    // Nested objects (dùng khi display)
    targetPlanning?: TargetPlanningModel;
    resultStatus?: ResultStatusModel;
    user?: UserModel;
}


// Response từ API
export interface TargetResultResponse {
    id: string;
    resultSummary: string;
    note: string;
    evaluator: string;
    evaluatedAt: string;
    targetPlanning: TargetPlanningModel;
    resultStatus: ResultStatusModel;
}