import { LegalDocumentTypeModel } from "./legal-document-type";
import { AdmstrProcedSectorModel } from "./admstr-proced-sector.model";
import { AdmstrProcedModel } from "./admstr-proced.model";
import { ObjTypeModel } from "@app/shared/models/main.model";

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
    admstrProcedSector: AdmstrProcedSectorModel
    note: string
    scope: ObjTypeModel
    kindMission: ObjTypeModel
}

export class PromugateAgencyModel {
    id: string
    name: string
}

export class LegalDocAdmstrProced {
    id: string
    legalDoc: LegalDocModel
    admstrProced: AdmstrProcedModel
}