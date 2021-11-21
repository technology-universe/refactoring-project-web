import { ReportModel } from './report.model'

export class PlanTargetModel {
    id: string
    reportId: string 
    type: string
    name: string
    description: string
    parentId: string

    report: ReportModel
}