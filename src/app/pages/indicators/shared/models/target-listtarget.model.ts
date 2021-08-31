import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"

export class TargetModelListTarget {
    id: string
    name: string
    description: string
    unitId: string
    unitName: string
    amountUnitId: string
    amountUnitName: string
    show: string
    targetValue: string
    targetValueUnitId: string
    targetValueUnitName: string
    forecast: string
    forecastUnitId: string
    forecastUnitName: string
    parentId: string
    planId: string
    
    unit: UnitModel
    parent: TargetModelListTarget
    plan: PlanModel
    childCount: number   
}