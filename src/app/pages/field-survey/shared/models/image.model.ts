export class ImageSurvey {
    id: string;
    placeId: string;
    place: any;
    imageTypeCode: string;
    imageType: ImageType;
    fileName: string;
    fileType: string;
    fileSize: string;
    fileURL: string;
    fileDescription: string;
    createdAt: string;
    updatedAt: string;
}

export class ImageSurveyShow {
    image: ImageSurvey;
    active: boolean;
}

export class ImageType {
    id: string;
    code: string;
    name: string;
    objClass?: string;
}