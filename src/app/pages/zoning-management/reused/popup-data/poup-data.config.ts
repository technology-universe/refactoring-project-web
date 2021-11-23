
export const PopupConfig = {
    notShowingFields: ["objectid", "id", "shape", "status", "statusUpdAt", "districtcode", "wardcode", "stageCode"],
    notShowingEditorFields: ["objectid", "id", "shape", "status", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat", "typedetail", "mallcode",
    "supermarketcode", "marketscode", "industrialclusterscode", "industrialparkscode", "businesslpgcode", "petrolscode", "tradesectorcode"],
    basicInforFields: ["name", "abbrname", "code", "address", "email", "phonenumber", "contact", "establishyear", "ward", "district", "area", "updatedat", "createdat", "note"],
    position: ["top-right", "top-left"],
    inputType: ["Combobox(SingleChoice)", "Combobox(MultiChoice)", "InputText", "TextView"],
    notShowingEditorCreateFields: ["objectid", "id", "shape", "status", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat"],
    showPlanning: [
        { field: "NumOfEtlMalls",  value: "" },
        { field: "NumOfDslMalls",  value: "" },
        { field: "NumOfUpgMalls",  value: "" },
        { field: "NumOfMallsCanPln",  value: "" }
    ]
}