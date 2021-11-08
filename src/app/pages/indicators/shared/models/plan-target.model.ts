import { PlanModel } from './plan.model'
import { TargetModel } from './target.model'

export class PlanTargetModel {
    id: string
    reportId: string
    report: string
    planId: string
    targetId: string

    plan: PlanModel
    target: TargetModel
}