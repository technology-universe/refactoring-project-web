import { UnitModel } from '@app/pages/category/shared/models/unit.model';
import { PlanModel } from './plan.model'
import { TargetModel } from './target.model'

export class PlanForecastModel {
    id: string;
    planId: string
    value: string
    q1: string
    q2: string
    q3: string 
    q4: string
    unitId: string
    createdAt: string
    
    plan: PlanModel
    unit: UnitModel
}