export class PredictionModel {
    id: string
    model: string
    objclassCode: string
    objclass: ObjClassModel
    year: string
    predictedValue: number
    isPrediction: boolean
    createdOn: string
    updateOn: string
    period: string
}
export class ObjClassModel {
    ​​​code: string;
    name: string;
}