import { ObjClassModel } from "@app/shared/models/main.model";

export class SurveyPlanModel {
	"code": string;
	"name": string;
	"description": string;
	"estStartDateTime": string;
	"estEndDateTime": string;
	"actStartDateTime": string;
	"actEndDateTime": string;
	"status": {
		"code": string;
		"name": string;
		"objClass": string;
	};
	"id": string;
	objClass: ObjClassModel;
}