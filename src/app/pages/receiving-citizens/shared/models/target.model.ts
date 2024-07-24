import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"
import { IconModel } from "./icon.model"

export class TargetModel {
    id: string
    planId: string
    planTargetId: string
    type: string
    name: string
    description: string
    show: string
    parentId: string 
    sourceId: string
    iconId: string
    order: string
    
    valueUnitId: string
    valueTarget: string
    valueForecast: string

    amountUnitId: string
    amountTarget: string
    amountForecast: string
    
    createdAt: string
    updatedAt: string

    valueUnit: UnitModel
    amountUnit: UnitModel
    parent: TargetModel
    plan: PlanModel
    icon: IconModel
    childCount: number
}