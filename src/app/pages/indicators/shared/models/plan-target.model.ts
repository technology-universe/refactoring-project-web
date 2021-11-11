import { PlanModel } from './plan.model'
import { TargetModel } from './target.model'

export class PlanTargetModel {
    id: string
    reportId: string
    report: string
    type: string
    name: string
    description: string
    parentId: string
}