export interface BaseUploadFileModel {
    id?: string,
    name?: string,
    fileName?: string,
    type?: string,
    mimeType?: string,
    fileSize?: number,
    file?: File,
    downloadFileURI?: string,
    status?: number,
}

export interface BaseUploadFileOutputModel {
    fileTypeCode: string,
    addList: BaseUploadFileModel[],
    deleteList: string[],
}