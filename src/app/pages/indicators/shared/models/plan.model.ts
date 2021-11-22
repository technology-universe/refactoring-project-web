import { ReportModel } from './report.model'

export class PlanModel {
    id: string;
    name: string
    reportId: string
    year: string
    origin: string
    forecast: string
    forecastUnitId: string
    growthRate: string
    growthRateUnitId: string

    report: ReportModel
}