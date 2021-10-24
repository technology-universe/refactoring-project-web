import { UnitModel } from '@app/pages/category/shared/models/unit.model';
import { PlanModel } from './plan.model'
import { TargetModel } from './target.model'

export class PlanForecastModel {
    id: string;
    planId: string
    forecast: string
    forecastUnitId: string
    createdAt: string
    
    plan: PlanModel
    unit: UnitModel
}