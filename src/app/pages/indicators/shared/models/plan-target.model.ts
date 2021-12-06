import { UnitModel } from "@app/pages/category/shared/models/unit.model"
import { ReportModel } from './report.model'
import { IconModel } from "./icon.model"

export class PlanTargetModel {
    id: string
    reportId: string 
    type: string
    name: string
    description: string
    show: string
    parentId: string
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
    parent: PlanTargetModel
    report: ReportModel  
    icon: IconModel
    childCount: number
}