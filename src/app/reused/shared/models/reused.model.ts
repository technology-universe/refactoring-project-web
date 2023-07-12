export class SelectboxModel {
    constructor() {
    }
    ser_id: string;
    ser_name: string;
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