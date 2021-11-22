import { LegalDocumentTypeModel } from "./legal-document-type";
import { SectorModel } from "./sector.model";

export class LegalDocModel {
    id: string;
    code: string
    abstract: string
    promugateAgency: PromugateAgencyModel
    promugateDate: string
    effectDate: string
    legalDocType: LegalDocumentTypeModel
    attachedFile: string
    effect: string
    admstrProcedSector: SectorModel
    note: string
}

export class PromugateAgencyModel {
    id: string
    name: string
}