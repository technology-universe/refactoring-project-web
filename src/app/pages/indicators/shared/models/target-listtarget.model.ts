import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"

export class TargetModelListTarget {
    id: string
    type: string
    name: string
    description: string
    show: string
    parentId: string
    planId: string
    sourceId: string
    iconId: string
    iconPath: string
    iconDescription: string

    parentName: string
    
    valueUnitId: string
    valueUnitName: string
    valueTargetValue: string
    valueForecast: string
    
    amountUnitId: string
    amountUnitName: string
    amountTargetValue: string
    amountForecast: string

    unit: UnitModel
    parent: TargetModelListTarget
    plan: PlanModel
    childCount: number   
}