
export const PopupConfig = {
    notShowingFields: ["objectid", "id", "shape", "status", "statusUpdAt", "districtcode", "wardcode", "stageCode"],
    notShowingEditorFields: ["objectid", "id", "shape", "status", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat", "typedetail", "mallcode",
    "supermarketcode", "marketscode", "industrialclusterscode", "industrialparkscode", "businesslpgcode", "petrolscode", "tradesectorcode"],
    basicInforFields: ["name", "abbrname", "code", "address", "email", "phonenumber", "contact", "establishyear", "ward", "district", "area", "updatedat", "createdat", "note"],
    position: ["top-right", "top-left"],
    inputType: ["Combobox(SingleChoice)", "Combobox(MultiChoice)", "InputText", "TextView"],
    notShowingEditorCreateFields: ["objectid", "id", "shape", "status", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat"],
    showPlanning: [
        { field: "NumOfEtlMalls",  value: "TTTM_MOI" },
        { field: "NumOfDslMalls",  value: "TTTM_GIAITOA" },
        { field: "NumOfUpgMalls",  value: "TTTM_NANGCAP" },
        { field: "NumOfMallsCanPln",  value: "TTTM_RAKHOIQUYHOACH" },
        { field: "NumOfEtlSupMark",  value: "SIEUTHI_MOI" },
        { field: "NumOfDslSupMark",  value: "SIEUTHI_GIAITOA" },
        { field: "NumOfUpgSupMark",  value: "SIEUTHI_NANGCAP" },
        { field: "NumOfSupMarkCanPln",  value: "SIEUTHI_DUAKHOIQH" },
        { field: "NumOfEtlMark",  value: "CHO_MOI" },
        { field: "NumOfDslMark",  value: "CHO_GIAITOA" },
        { field: "NumOfUpgMark",  value: "CHO_NANGCAP" },
        { field: "NumOfMarkCanPln",  value: "CHO_DUAKHOIQH" },
    ]
}