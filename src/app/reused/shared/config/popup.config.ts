export const PopupConfig = { 
    notShowingFields: ["objectId", "id", "shape", "statusUpdAt", "districtcode", "wardcode"],
    notShowingEditorFields: ["objectid", "id", "shape", "statusupdat", "district", "districtcode", "ward", "wardcode", "updatedat", "createdat"],
    notShowingEditorFieldsPolygon: ["objectid", "id", "shape", "statusupdat", "updatedat", "createdat"],
    notShowingExtendedFields: ["id", "code", "name", "statusupdat", "updatedat", "createdat" , "censorshipstatus"],
    notShowingExtendedFieldsFairsEvt: ["id", "statusupdat", "updatedat", "createdat", "status", "numofentparticipate", "censorshipstatus"],
    notShowingExtendedFieldsSupported: ["id", "code", "name", "statusupdat", "updatedat", "createdat", "status", "capacity", "exportturnover", "censorshipstatus"],
    notShowingExtendedFieldsForPopup: ["objectid", "id", "statusupdat", "updateddat", "createdat", "status", "censorshipstatus"],
    notShowingExtendedFieldsAgriIndFacility: ["id", "statusupdat", "updatedat", "createdat", "district", "districtcode", "ward", "wardcode", "censorshipstatus"],
    notShowingExtendedFieldsAgriProductManage: ["id", "code", "name", "statusupdat", "updatedat", "createdat", "status", "censorshipstatus"],
    basicInforFields: ["name", "abbrname", "code", "address", "businessname", "businesscode", "businessaddress", "email", "phonenumber", "contact", "establishyear", "ward", "district", "area", "updatedat", "createdat", "note", "economicsectors"],
    position: ["top-right", "top-left"],
    inputType: ["Combobox(SingleChoice)", "Combobox(MultiChoice)", "InputText", "TextView"],
}