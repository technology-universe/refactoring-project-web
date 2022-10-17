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