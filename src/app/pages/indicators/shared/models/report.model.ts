import { IconModel } from '../models/icon.model'

export class ReportModel {
    id: string
    name: string
    iconId: string
    type: string
    show: string
    order: string
    
    icon: IconModel
}