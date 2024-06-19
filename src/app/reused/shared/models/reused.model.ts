export class SelectboxModel {
    constructor() {
    }
    ser_id: string;
    ser_name: string;
}
export interface Folder {
    code: string;
    name: string;
    nameAlias: string;
    id: string;
}
export class FilesUploadModel {
    id?: string
    downloadFileURI: string;
    fileName: string;
    type: string;
    fileSize: number;
    name: string;
}

export class FilesUploadModelV2 {
    id?: string
    downloadFileURI: string;
    fileURL: string;
    fileName: string;
    type: string;
    fileSize: string;
    name: string;
}
export class FilesUpload {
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