import { IconModel } from '../models/icon.model'

export class ReportModel {
    id: string
    name: string
    iconId: string
    reportId: string
    reportType: string
    show: string
    order: string
    
    icon: IconModel
}