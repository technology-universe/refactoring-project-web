import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { AutoFormProcess } from "@app/core/lib/auto-form-process";
import { AuthService } from "@app/core/services/auth/auth.service";
import { BasicService } from "@app/core/services/basic/basic.service";
import { LayerListService } from "@app/core/services/layerlist/layerlist.service";
import { MainService } from "@app/core/services/main/main.service";
import { ExtendedManagementService } from "@app/pages/maps/extended/shared/services/extended-management.service";
import { SelectboxWSearchComponent } from "@app/reused/selectbox-w-search/selectbox-w-search.component";
import { ApiReturnModel } from "@app/shared/models/global.model";
import { LayerListModel } from "@app/shared/models/layerlist.model";
import { ObjectFieldModel } from "@app/shared/models/main.model";
import { TranslateService } from "@ngx-translate/core";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { ToastrService } from "ngx-toastr";
import { SelectboxMultiChoiceV1Component } from "../../reused/selectbox-multi-choice-v1/selectbox-multi-choice-v1.component";
import { ReportManagementService } from "../../shared/services/report-management.service";
import { ReportPublicationService } from "../../shared/services/report-publication.service";
import * as XLSX from "xlsx";
import { ExportResultModalComponent } from "../../reused/export-result-modal/export-result-modal.component";
import { AutoFormRegex } from "@app/core/lib/auto-form-regex";

@Component({
  selector: "app-public-report-form",
  templateUrl: "./public-report-form.component.html",
  styleUrls: ["./public-report-form.component.scss"],
})
export class PublicReportFormComponent implements OnInit {
  @ViewChild("selectboxObjClassId")
  _selectboxField: SelectboxWSearchComponent;
  @ViewChild("selectboxEnterpriseId")
  _selectboxEnterprise: SelectboxMultiChoiceV1Component;
  @ViewChild(ExportResultModalComponent)
  _resultModal: ExportResultModalComponent;

  enterpriseButton: any = {
    handmade: "handmade",
    importExcel: "importExcel",
  };
  selectedAddingMode: string = "handmade";

  isAddingDataByExcel: boolean = false;
  isDisabledSubmitImport: boolean = true;
  elementInputFile: any;
  fileUpload: any;
  excelFileData: any;

  selectedDataLayer: LayerListModel = new LayerListModel();
  objClassList: any;

  selectedEnterprise: any[] = [];
  listEnterprises: any;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  objFields: ObjectFieldModel[] = [];
  _returnData: object = {};
  _notShowingEditorFields: string[] = [
    "id",
    "code",
    "name",
    "wordtemplateurl",
    "exceltemplateurl",
    "status",
    "statusupdat",
    "createdat",
    "updatedat",
  ];
  dataId: string = "";
  showingData: any;

  emailTagList: any = {};

  fileCode: string = "ESRReportAssignment";
  code: string = "ESRReportTemplate";
  subCode: string = "";
  isCreatePage: boolean;

  constructor(
    private basicService: BasicService,
    private mainService: MainService,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    private toast: ToastrService,
    private extMgntService: ExtendedManagementService,
    private layerListService: LayerListService,
    public reportManagementService: ReportManagementService,
    public reportPublicationService: ReportPublicationService,
    public translate: TranslateService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    if (this.dataId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
    this.loadObjClassData();
  }

  loadObjFields() {
    this.mainService
      .getListObjFields(this.code, this.subCode, "")
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            if (this.isCreatePage) {
              this.showingData = null;
              this.filterNotInputFields();
            } else {
              this.loadData(this.dataId);
            }
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  loadData(id: string) {
    this.reportManagementService.getReportTemplateById(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.filterNotInputFields();
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  //#region Enterprise
  onSelectAddingType(mode: string) {
    this.selectedAddingMode = mode;
    if (mode == this.enterpriseButton.handmade) {
      // do somethings
    }
    if (mode == this.enterpriseButton.importExcel) {
      this.isDisabledSubmitImport = true;
    }
  }
  //#endregion

  //#region IMPORT EXCEL
  cancelAdd() {
    if (this.elementInputFile) {
      this.elementInputFile.value = "";
      this.elementInputFile.nextElementSibling.innerText =
        this.translate.instant("editor-widget-import_choosing_file");
    }
    this.fileUpload = null;
    this.isAddingDataByExcel = false;
    this.isDisabledSubmitImport = true;
  }

  onFileSelected($event) {
    if (this.fileUpload) this.fileUpload = null;
    this.elementInputFile = $event.target;

    //get and check file
    this.fileUpload = $event.target.files[0];
    if (
      this.fileUpload.type ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
      this.isDisabledSubmitImport = false;
    else {
      this.toast.error(
        this.translate.instant("editor-widget-import_invalid_file")
      );
      this.isDisabledSubmitImport = true;
    }

    //review file name
    var fileName = this.fileUpload.name;
    var nextSibling = $event.target.nextElementSibling;
    nextSibling.innerText = fileName;

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(this.fileUpload);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: "binary" });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelFileData = data;
      this.excelFileData.shift();
    };
  }

  reviewImportExcel() {
    console.log("reviewImportExcel");
  }

  submitImportExcel() {
    this.isAddingDataByExcel = true;
    this.reportPublicationService
      .importEnterpriseEmailExcel(this.fileUpload.name, this.fileUpload)
      .subscribe(
        (rs) => {
          this.isAddingDataByExcel = false;
          let result = rs as ApiReturnModel;
          if (!this.authService.checkInvalidResponse(result)) {
            this._resultModal.open(this.excelFileData, result.data);
          }
        },
        (error) => {
          this.isAddingDataByExcel = false;
          this.toast.error(error.message);
        }
      );
  }

  downloadSampleFile() {
    let tmp = new Date().getTime();
    let fileName = this.fileCode + tmp;
    let url =
      "assets/file/ExcelImport_New/ExcelImport_" +
      this.fileCode +
      ".xlsx";
    let link = document.createElement("a");
    link.download = fileName;
    link.href = url;
    link.click();
  }
  //#endregion

  //#region Auto Form
  renderNameByCode(code: string) {
    let objField = new ObjectFieldModel();
    for (let field of this.objFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields,
      true
    );
  }
  //#endregion

  submitPublicEnterprise() {
    let data = null;
    this.reportPublicationService
      .createMultiEnterprisePublic(data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            // this.showingData = result.data;
            this.filterNotInputFields();
            this.toast.success(
              this.translate.instant("create-success")
            );
            this.back();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  submit() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    this.reportManagementService
      .editReportTemplate(this.dataId, data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
            this.filterNotInputFields();
            this.toast.success(
              this.translate.instant("create-success")
            );
            this.back();
          } else {
            if (!this.authService.checkInvalidResponse(result))
              this.toast.error(result.message);
          }
        },
        (error) => {
          this.toast.error(error.message);
        }
      );
  }

  //#region enterprise
  loadObjClassData() {
    this.layerListService.getList("").subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objClassList = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  getListEnterprises(layerCode: string, layerSubCode: string) {
    this.extMgntService.getListBaseEnt(layerCode, layerSubCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listEnterprises = result.data;
        } else {
          if (!this.authService.checkInvalidResponse(result))
            this.toast.error(result.message);
        }
      },
      (error) => {
        this.toast.error(error.message);
      }
    );
  }

  onSelectDataLayer($event) {
    this.selectedDataLayer = $event.data;
    this._selectboxEnterprise.refresh();
    console.log("onSelectDataLayer", $event);
    this.getListEnterprises(
      this.selectedDataLayer.code,
      this.selectedDataLayer.subCode
    );
  }

  getBussinessCode(item) {
    return item.code + item.objClass.code;
  }

  onSelectEnterprise($event) {
    this.selectedEnterprise = $event;

    // init Taglist container
    for (let item of this.selectedEnterprise) {
      this.emailTagList[this.getBussinessCode(item)] = [];
    }
    console.log("onSelectEnterprise", $event);
  }

  onTagsChanged($event) {
    console.log("onTagsChanged", $event);
    console.log("emailTagList", this.emailTagList);
    debugger
    let enterValue = $event.tag.displayValue;
    let msgError = AutoFormRegex.MailValidate(enterValue);
    if (!msgError) this.toast.error(enterValue + msgError);
    
    for (let item of this.selectedEnterprise) {
      let tagList = this.emailTagList[this.getBussinessCode(item)];
      this.emailTagList[this.getBussinessCode(item)] = tagList.filter((item) => item.displayValue !== enterValue);
    }
    console.log("emailTagList", this.emailTagList);
  }
  //#endregion

  back() {
    this.basicService.backToPreviousPage(`report-form/publication`);
  }
}
