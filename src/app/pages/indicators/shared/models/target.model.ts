import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"

export class TargetModel {
    id: string
    name: string
    description: string
    unitId: string
    amountUnitId: string
    show: string
    targetValue: string
    targetValueUnitId: string
    forecast: string
    forecastUnitId: string
    parentId: string
    planId: string
    
    unit: UnitModel
    parent: TargetModel
    plan: PlanModel
    childCount: number   
}