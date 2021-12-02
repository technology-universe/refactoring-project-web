import { UnitModel } from '@app/pages/category/shared/models/unit.model';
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
    forecastUnit: UnitModel
    growthRateUnit: UnitModel
}