import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { PlanModel } from "./plan.model"

export class TargetModel {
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
    valueTarget: string
    valueForecast: string

    amountUnitId: string
    amountTarget: string
    amountForecast: string 

    unit: UnitModel
    parent: TargetModel
    plan: PlanModel
    childCount: number   
}