import { TargetModel } from "./target.model"
import { TimeModel } from "./time.model"

export class ValueTargetModel {
    id: string
    plandId: string
    targetId: string
    timeId: string

    amount: string
    value: string
    compare1: string
    compare1Amount: string
    compare2: string
    compare2Amount: string
    compare3: string
    compare3Amount: string
    data1Value: string
    data1Amount: string
    data2Value: string
    data2Amount: string
    data3Value: string
    data3Amount: string
    data4Value: string
    data4Amount: string
    data5Value: string
    data5Amount: string

    target: TargetModel
    time: TimeModel
}