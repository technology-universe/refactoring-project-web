export class department {
    code: string;
    name: string;
    show: string;
}
export class DataOld {
    id:string;
    code: string;
    name: string;
    businessName: string;
    businessCode: string;
    fileURL: string;
    department: { name?: string; code: string }
    docType: string;
    fileName: string;
    issuedAgency: string;
    expiredDate: Date;
    issuedDate: Date;
    textNumber: string;
    objClassCode:string;
    admstrProcedSector:{code:string}
    chemicalName: string;
    CAS: string;
    chemicalFormula: string;
    chemicalProperties: string;
    supplier: string;
    area: string;
    totalLabors: string;
    yearJointKeyEnt: string;
    typeEnergy: string;
    auditingAuthority: string;
}
export class fileUpload {
    downloadFileURI: string;
    fileName: string
    fileSize: number
}
export interface Folder {
    code: string;
    name: string;
    nameAlias: string;
    id: string;
}
export class FileType {
    code: string;
    name: string;
    folder: Folder;
    fileExtensions: string;
    uploadSize: string;
    id: string;
}