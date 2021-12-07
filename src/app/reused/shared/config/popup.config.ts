export const PopupConfig = { 
    notShowingFields: ["objectId", "id", "shape", "statusUpdAt", "districtcode", "wardcode"],
    notShowingEditorFields: ["objectid", "id", "shape", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat"],
    notShowingExtendedFields: ["id", "code", "name", "statusupdat", "updatedat", "createdat", "status"],
    notShowingExtendedFieldsFairsEvt: ["id", "statusupdat", "updatedat", "createdat", "status", "numofentparticipate"],
    notShowingExtendedFieldsSupported: ["id", "code", "name", "statusupdat", "updatedat", "createdat", "status", "capacity", "exportturnover"],
    notShowingExtendedFieldsForPopup: ["id", "statusupdat", "updateddat", "createdat", "status"],
    basicInforFields: ["name", "abbrname", "code", "address", "email", "phonenumber", "contact", "establishyear", "ward", "district", "area", "updatedat", "createdat", "note", "economicsectors"],
    position: ["top-right", "top-left"],
    inputType: ["Combobox(SingleChoice)", "Combobox(MultiChoice)", "InputText", "TextView"],
    disableFields: ["NumOfEtlMalls", "NumOfDslMalls", "NumOfUpgMalls"]
}