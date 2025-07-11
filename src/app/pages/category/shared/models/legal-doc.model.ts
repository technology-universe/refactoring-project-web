import { LegalDocumentTypeModel } from "./legal-document-type";
import { AdmstrProcedSectorModel } from "./admstr-proced-sector.model";
import { AdmstrProcedModel } from "./admstr-proced.model";
import { ObjTypeModel } from "@app/shared/models/main.model";

export class LegalDocModel {
    id: string;
    code: string
    abstract: string
    promulgateAgency: PromulgateAgencyModel
    promulgateDate: string
    effectDate: string
    legalDocType: LegalDocumentTypeModel
    attachedFile: string
    effect: ObjTypeModel
    admstrProcedSector: AdmstrProcedSectorModel
    note: string
    scope: ObjTypeModel
    docFormType: ObjTypeModel
    admstrProceds: AdmstrProcedModel[]
    admstrProcedSectors: AdmstrProcedSectorModel[]
    kindMissions: ObjTypeModel[]
    replacedDocs: LegalDocModel[]
}

export class PromulgateAgencyModel {
    id: string
    code: string
    name: string
}

export class LegalDocAdmstrProced {
    id: string
    legalDoc: LegalDocModel
    admstrProced: AdmstrProcedModel
}
