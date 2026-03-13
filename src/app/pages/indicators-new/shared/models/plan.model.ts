import { UnitModel } from '@app/pages/category/shared/models/unit.model';
//import { PlanForecastModel } from './plan-forecast.model';
//import { ReportModel } from './report.model'

export class PlanModel {
    id: string
    type: string
    name: string
    reportId: string
    year: string
    fromYear: string
    toYear: string
    origin: string
    forecastId: string
    growthRate: string
    growthRateUnitId: string
    planId: string

    createdAt: string
    updatedAt: string

    //report: ReportModel
    growthRateUnit: UnitModel
    //forecast: PlanForecastModel
}