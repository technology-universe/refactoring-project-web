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

  isDisabledSubmitImport: boolean = true;
  elementInputFile: any;
  fileUpload: any;
  excelFileData: any;

  selectedDataLayer: LayerListModel = new LayerListModel();
  objClassList: any;

  selectedEnterprise: any[] = [];
  listEnterprises: any;

  publicEnterpriseData: any[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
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

  isDisabledPublic: boolean = true;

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
          this.loadDataPublicEnterprise(this.showingData.code);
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

  loadDataPublicEnterprise(reportTemplateCode: string) {
    this.reportPublicationService.getReportAssignment(reportTemplateCode).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.publicEnterpriseData = result.data;
          if (this.hasEnterpriseData()) {
            // set value selectbox 01
            let objClassItem = this.objClassList.find(el => el.code === this.publicEnterpriseData?.[0]?.objClassITD?.code);
            if (!objClassItem) return;
            this._selectboxField.selectedRow(objClassItem);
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

  //#region Enterprise
  onSelectAddingType(mode: string) {
    this.selectedAddingMode = mode;
    if (mode == this.enterpriseButton.handmade) {
      this.loadData(this.dataId);
    }
    if (mode == this.enterpriseButton.importExcel) {
      this.isDisabledSubmitImport = true;
      this._selectboxEnterprise.refresh();
      this.selectedEnterprise = [];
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

  submitImportExcel() {
    this.reportPublicationService
      .importEnterpriseEmailExcel(this.fileUpload.name, this.fileUpload)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;

          if (result.code !== 0) {
            this.toast.error(result.message);
            return;
          }

          if (!this.authService.checkInvalidResponse(result)) {
            this._resultModal.open(this.excelFileData, result.data);
            this.isDisabledPublic = false;
          }
        },
        (error) => {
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

  getReportAssignments() {
    let eSRReportAssignments = [];
    for (let item of this.selectedEnterprise) {
      let businessKey = this.getBusinessCode(item);
      let emailList = [];
      for (let itemTag of this.emailTagList[businessKey]) {
        let email = itemTag.displayValue;
        emailList.push(email)
      }
      let itemReportAssignment = {
        "businessCode": (item.businessCode && item.businessCode !== "") ? item.businessCode : item.code,
        "emails": emailList.join(";")
      }
      eSRReportAssignments.push(itemReportAssignment);
    }
    return eSRReportAssignments;
  }

  submitPublicEnterprise() {
    let data = {
      "reportTemplate": {
        "code": this.showingData.code,
        "name": this.showingData.name,
        "description": this.showingData.description,
        "wordTemplateURL": this.showingData.wordTemplateURL,
        "excelTemplateURL": this.showingData.excelTemplateURL,
        "dueDate": this.showingData.dueDate,
        "status": {
          "code": "1",
          "name": "Công khai",
          "objClass": "ESRReportTemplateStatus"
        }
      },
      "objClassITD": {
        "code": this.selectedDataLayer.code,
        "name": this.selectedDataLayer.name,
        "nameEn": this.selectedDataLayer.nameEn
      },
      "eSRReportAssignments": this.getReportAssignments()
    };

    this.createEnterprisePublic(data);
  }

  createEnterprisePublic(data) {
    this.reportPublicationService
      .createMultiEnterprisePublic(data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.isDisabledPublic = false;
            this.loadData(this.dataId);
            this.toast.success(
              this.translate.instant("global_confirm_success")
            );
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

  submit(status) {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data["Description"] = (data["Description"] != null) ? data["Description"] : "";
    if (status === 'public') data["status"] = { code: "1" };

    this.reportManagementService
      .editReportTemplate(this.dataId, data)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
            this.filterNotInputFields();
            if (status === 'public') {
              this.toast.success(
                this.translate.instant("global_public_success")
              );
            } else {
              this.toast.success(
                this.translate.instant("global_edit_success")
              );
            }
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
          this.listEnterprises = result.data.map((item) => ({
            ...item,
            objClass: { code: layerCode },
          }));
          // set value selectbox 02
          let enterpriseList = [];
          this.publicEnterpriseData.forEach(item => {
            let enterpriseItem = this.listEnterprises.filter(el => el.businessCode === item.businessCode)[0];
            if (enterpriseItem) {
              enterpriseItem["emailTags"] = this.convertStrToArrEmails(item.emails);
              enterpriseList.push(enterpriseItem);  
            }
          });
          // this.selectedEnterprise = enterpriseList;
          this._selectboxEnterprise.selectedMulti(enterpriseList);
          this.setButtonStatus();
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

  setButtonStatus() {
    // button xác nhận
    if (this.isEditorStatus()) {
      this._selectboxEnterprise.disabled = false;
      this._selectboxField.disabled = false;
    } else {
      this._selectboxEnterprise.disabled = true;
      this._selectboxField.disabled = true;
    }

    // button công khai
    if (this.hasEnterpriseData()) {
      this.isDisabledPublic = false;
    } else {
      this.isDisabledPublic = true;
    }
  }

  onSelectDataLayer($event) {
    this.selectedDataLayer = $event.data;
    this._selectboxEnterprise.refresh();
    this.getListEnterprises(
      this.selectedDataLayer.code,
      this.selectedDataLayer.subCode
    );
  }

  getBusinessCode(item) {
    let businessCodeValue = (item.businessCode) ? item.businessCode: item.code;
    return businessCodeValue + "_" + item.objClass.code;
  }

  onSelectEnterprise($event) {
    this.selectedEnterprise = $event;

    // init Taglist container
    for (let item of this.selectedEnterprise) {
      let contactEmailList = (item.email && item.email != '') ? [{ displayValue: item.email }] : [];
      this.emailTagList[this.getBusinessCode(item)] = contactEmailList;
    }

    // set value email when click edit
    if (this.hasEnterpriseData()) {
      for (let item of this.publicEnterpriseData) {
        let results = [];
        let emailArray = this.convertStrToArrEmails(item.emails);
        for (let email of emailArray) {
          results.push({ displayValue: email });
        }
        if (!item.objClassITD?.code) continue;
        this.emailTagList[item.businessCode + "_" + item.objClassITD?.code] = results;
      }
    }
  }

  onTagsChanged($event) {
    let enterValue = $event.tag.displayValue;

    // validate email
    let msgError = AutoFormRegex.MailValidate(enterValue);
    if (msgError) {
      for (let item of this.selectedEnterprise) {
        let tagList = this.emailTagList[this.getBusinessCode(item)];
        this.emailTagList[this.getBusinessCode(item)] = tagList.filter((item) => item.displayValue !== enterValue);
      }
      this.toast.error(enterValue + msgError);
    }

    // validate duplicate
    // let itemExsist = [];
    // for (let item of this.selectedEnterprise) {
    //   let tagList = this.emailTagList[this.getBusinessCode(item)];
    //   itemExsist = tagList.filter((item) => item.displayValue === enterValue);
    // }
    // if (itemExsist.length > 1) {
    //   this.toast.error(enterValue + " đã tồn tại.");
    // }
  }
  //#endregion

  back() {
    this.basicService.backToPreviousPage(`report-form/publication`);
  }

  isEditorStatus() {
    return this.showingData?.status?.code === '0';
  }

  hasEnterpriseData() {
    return this.publicEnterpriseData.length > 0;
  }

  convertStrToArrEmails(emails: string) {
    return emails.split(";").filter((item) => item !== "");
  }
}
