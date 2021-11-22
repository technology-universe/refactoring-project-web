import { LegalDocumentTypeModel } from "./legal-document-type";
import { SectorModel } from "./sector.model";

export class LegalDocModel {
    id: string;
    code: string
    abstract: string
    promugateAgency: string
    promugateDate: string
    effectDate: string
    legalDocType: LegalDocumentTypeModel
    attachedFile: string
    effect: string
    admstrProcedSector: SectorModel
    note: string
}