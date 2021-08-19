import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"

export class TargetModel {
    id: string
    name: string
    description: string
    targetValue: string
    forecast: string
    unitId: string
    parentId: string
    planId: string
    
    unit: UnitModel
    parent: TargetModel
    plan: PlanModel

    childCount: number
    show: string
}