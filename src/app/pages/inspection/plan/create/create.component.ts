import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from '@core/lib/auto-form-process';
import { MainService } from '@core/services/main/main.service';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { BaseEntModel, ObjectFieldModel } from '@app/shared/models/main.model';
import { AutoFormRegex } from '@core/lib/auto-form-regex';
import { FieldsService } from '@core/services/fields/fields.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';
import { SelectboxMultiChoiceTableComponent } from '@app/reused/selectbox-multi-choice-table/selectbox-multi-choice-table.component';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import {
  FilesUploadModel,
  FilesUploadModelV2,
} from '@app/reused/shared/models/reused.model';
import { BusinessModalComponent } from '../business-modal/business-modal.component';
import * as XLSX from 'xlsx';
import { ExportResultModalComponent } from '@app/reused/export-result-modal/export-result-modal.component';
type AOA = any[][];
@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  @ViewChild('selectboxFieldId') _selectboxField: SelectboxWSearchComponent;
  @ViewChild('selectboxMultiTargetId')
  _selectboxTarget: SelectboxMultiChoiceTableComponent;
  @ViewChild(BusinessModalComponent) modal;
  @ViewChild(ExportResultModalComponent)
  private _exportResultModalComponent: ExportResultModalComponent;

  inspectionFileType: string = 'InspectionDoc';
  code: string = 'InspectionPlan';
  subCode: string = '';
  objClassData: any = {
    code: '',
    subCode: '',
  };
  objFields: ObjectFieldModel[] = [];

  selectboxFieldTitle: string = 'global_selectbox-title';
  selectboxMultiTargetTitle: string = 'inspection-plan-placeholder_target';

  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  _returnData: object = {};

  _notShowingEditorFields: string[] = [
    'createdat',
    'updatedat',
    'id',
    'district',
    'ward',
    'fields',
    'targets',
  ];

  dataId: string = '';
  showingData: InspectionPlanModel = new InspectionPlanModel();

  fieldsData: any; // [{id, name},...]
  fieldsApiUrl: string;
  selectedField: any; // {id, data: {code,...}}

  targetsDataList: any; // [{id, name, objClass: {name}},...]
  targetsApiUrl: string;
  selectedTarget: any = [];

  @ViewChild(FileUploadModalComponent)
  _uploadFileModal: FileUploadModalComponent;
  modalTitle: string = 'Tải tập tin';
  title: string = '';
  subTitle: string = '';
  // file
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  //Import
  @ViewChild('selectedFormTypeSelectboxSearch')
  _selectedFormTypeSelectboxWSearchComponent: SelectboxWSearchComponent;
  selectedFormTypeId: any;
  listFormType = [
    {
      id: '1',
      name: 'Nhập dữ liệu theo Form mẫu',
    },
    {
      id: '2',
      name: 'Nhập dữ liệu bằng File Excel',
    },
  ];
  nextSibling: any;
  fileExcelUpload: any;
  dataFileUpload: any;
  headDataFileUpload: any; // excel row header
  excelFileData: any;
  ///
  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private planService: PlanService,
    private route: ActivatedRoute,
    private fieldsService: FieldsService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
    this.route.queryParams.subscribe((params) => {
      this.objClassData.code = params.objClassCode;
      this.objClassData.subCode = params.objClassSubCode;
    });
  }

  ngOnInit(): void {
    this.checkPageType();
    this.selectedFormTypeId = this.listFormType[0].id;
  }

  loadAttachFile(inspectionPlanCode, fileType) {
    this.planService
      .getDocByInspectionPlanCode(inspectionPlanCode, fileType)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.fileUploaded = result.data;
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

  openUploadFileModal() {
    this._uploadFileModal.open(this.modalTitle, this.title, this.subTitle);
  }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    } else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data;
          this.getApiUrlDataCombobox();
          this.loadDataForFieldCombobox();

          if (this.isCreatePage) {
            this.showingData = new InspectionPlanModel();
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

  loadDataForFieldCombobox() {
    this.loadEntData(this.fieldsApiUrl, (data) => {
      this.fieldsData = data;

      // auto select value with selectbox Lĩnh vực
      let selectedField = this.fieldsData.filter(
        (item) => item.code === this.objClassData.code
      )[0];
      if (selectedField) {
        this._selectboxField.selectedRow(selectedField);
      }
    });
  }

  getApiUrlDataCombobox() {
    for (let field of this.objFields) {
      if (field.code == 'Fields') {
        this.fieldsApiUrl = field.apiURL;
      }
      if (field.code == 'Targets') {
        this.targetsApiUrl = '{ItdApiURL}/BaseEnt'; // field.apiURL;
      }
    }
  }

  loadDataComboboxTarget(objClassData: any) {
    let queryParamsTarget = '';
    if (objClassData.code)
      queryParamsTarget += `?objClassCode=${objClassData.code}`;
    if (objClassData.subCode)
      queryParamsTarget += `&objClassSubCode=${objClassData.subCode}`;

    this.loadEntData(this.targetsApiUrl + queryParamsTarget, (data) => {
      this.selectboxMultiTargetTitle = 'global_selectbox-multichoice-title';
      this.targetsDataList = data;
    });
  }

  onSelectField($event) {
    this.selectedField = $event.data;
    this._selectboxTarget.refresh();
    this.selectedTarget = [];
    this.loadDataComboboxTarget($event.data);
  }

  onSelectTarget($event) {
    this.selectedTarget = $event;
  }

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

  loadEntData(apiUrl: string, callback: any) {
    this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          callback(result.data);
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
    this.planService.readInspectionPlan(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          // selectField: setValue for field combobox single choice
          if (result.data.fields) {
            this._selectboxField.selectedRow(result.data.fields);
          }

          // selectTarget: setValue for target combobox multi choice
          let targetList = [];
          for (let target of result.data.targets) {
            target['code_'] = target.code;
            target['code'] = target.businessCode;
            targetList.push(target);
          }
          this.selectedTarget = targetList;
          this.loadAttachFile(result.data.code, this.inspectionFileType);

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

  back() {
    this.basicService.backToPreviousPage(`inspection/plan`);
  }

  //#region Auto Form
  onFormChange($event) {
    this._returnData = $event;
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );
  }
  //#endregion

  //#region submit data
  // file
  updateFile($event) {
    this.fileUpload = [...$event.fileUpload];
    this.fileUploaded = [...$event.fileUploaded];
    // //giao nhau
    // const intersect = this.fileUpload.filter(fu => {
    //   return this.fileUploaded.some(fud => fud.fileName == fu.name)
    // })
    // // loại bỏ phân giao nhau
    // this.fileUpload = this.fileUpload.filter(fu => {
    //   return !intersect.some(its => its.name == fu.name);
    // })
    // // giữ lại các file trùng
    // this.fileUploaded = this.fileUploaded.filter(fud => {
    //   return intersect.some(its => its.name == fud.fileName);
    // })
  }

  handleSubmit() {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (!this.selectedField) {
      requirementData?.invalidFields?.unshift('Lĩnh vực');
      requirementData.isValid = false;
    }

    if (!this.selectedTarget?.length) {
      requirementData?.invalidFields?.unshift('Đối tượng');
      requirementData.isValid = false;
    }

    if (requirementData.isValid) {
      if (this.fileUpload.length > 0) {
        this.planService
          .uploadFile(this.fileUpload, this.inspectionFileType)
          .subscribe(
            (rs) => {
              let result = rs as ApiReturnModel;
              if (result.code == 0) {
                this.fileUploaded.forEach((fud) => {
                  if (!fud.fileURL) {
                    fud.fileURL = result.data.find(
                      (rf) => rf.name == fud.fileName
                    )?.downloadFileURI;
                  }
                });
                this.submitData();
              } else {
                if (!this.authService.checkInvalidResponse(result)) {
                  this.toast.error(result.message);
                }
              }
            },
            (error) => {
              this.toast.error(error.message);
            }
          );
      } else {
        this.fileUploaded = this.fileUploaded.filter(
          (item) => item.fileURL !== null
        );
        this.submitData();
      }
    } else {
      let fields = requirementData.invalidFields.join(', ');
      this.toast.error(
        this.translate
          .instant('popup-editor-error_required')
          .replace('{fields}', fields)
      );
    }
  }
  submitData() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    data['Fields'] = {};
    data['Targets'] = [];
    if (this.selectedField) {
      data['Fields'] = { code: this.selectedField.code };
      if (this.selectedField.subCode) {
        data['Fields'].subCode = this.selectedField.subCode;
      }
    }
    if (this.selectedTarget.length > 0) {
      this.selectedTarget.forEach((element) => {
        let objBusinessCode = {
          BusinessCode: element.businessCode
            ? element.businessCode
            : element.code,
        };
        data['Targets'].push(objBusinessCode);
      });
    } else {
      data['Targets'] = [{}];
    }

    let fileUploadData = [];
    for (let item of this.fileUploaded) {
      let itemFile = {
        InspectionPlanCode: data['Code'],
        FileName: item.fileName,
        Name: item.name,
        FileSize: item.fileSize.toString(),
        FileType: this.inspectionFileType,
        FileURL: item.fileURL,
      };
      fileUploadData.push(itemFile);
    }
    data['Files'] = fileUploadData;

    if (!this.isCreatePage) {
      this.update(this.dataId, data);
    } else {
      this.create(data);
    }
  }
  submit() {
    if (this.selectedFormTypeId == '1') {
      this.handleSubmit();
    } else {
      if (!this.fileExcelUpload) {
        const errorMessage = this.translate.instant(
          'create_document_tool-file_management-import_excel-choosing_no_file_success_message'
        );
        this.toast.error(errorMessage);
        return;
      }
      this.uploadInspectionPlan(this.fileExcelUpload);
    }
  }

  create(data) {
    this.planService.createInspectionPlan(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('inspection-plan-create_success')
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

  update(id: string, data) {
    this.planService.updateInspectionPlan(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('inspection-plan-update_success')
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
  //#endregion

  validate(
    type: string,
    value,
    maxSize: number,
    minSize: number,
    maxValue: string,
    minValue: string
  ) {
    return AutoFormRegex.AutoValidate(
      type,
      value,
      maxSize,
      minSize,
      maxValue,
      minValue
    );
  }

  getBussinessChoseList() {
    // Lấy danh sách chi tiết các doanh nghiệp đã chọn
    this.modal.listItem = this.selectedTarget;
    this.modal.open(this.selectedTarget);
  }

  //Import
  handleChangeFormType($event) {
    this.selectedFormTypeId = $event;
    this.resetTableExcelImport();
  }

  readFileExcelToTable(file) {
    const reader: FileReader = new FileReader();
    reader.onload = (e: any) => {
      /* read workbook */
      const bstr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(bstr, { type: 'binary' });

      /* grab first sheet */
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];

      /* save data */
      this.dataFileUpload = <AOA>(
        XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, range: 0 })
      );
      this.headDataFileUpload = this.dataFileUpload[0];
      this.dataFileUpload = this.dataFileUpload.slice(1); // remove first header record
      const ws2: XLSX.WorkSheet = wb.Sheets[wb.SheetNames[1]];
    };
    reader.readAsBinaryString(file);
  }

  handleClearSelectFile($event) {
    const fileInputElement = $event as HTMLInputElement;
    if (fileInputElement) fileInputElement.value = '';

    this.fileUpload = undefined;
    this.nextSibling.innerText = this.translate.instant(
      'create_document_tool-file_management-import_excel-choosing_file'
    );
    this.headDataFileUpload = [];
    this.dataFileUpload = [];
  }

  handleSelectFile($event) {
    const file = $event.target.files[0];
    if (!file) return;

    if (
      file.type !==
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ) {
      const errorMessage = this.translate.instant(
        'create_document_tool-file_management-import_excel-choosing_invalid_file_error_message'
      );
      this.toast.error(errorMessage);
      return;
    }
    this.readFileExcelToTable(file);
    this.fileExcelUpload = file;
    const fileName = this.fileExcelUpload.name;
    this.nextSibling = $event.target.nextElementSibling;
    if (this.fileExcelUpload) {
      this.nextSibling.innerText = 'Tệp đã chọn: ' + fileName;
    } else {
      this.nextSibling.innerText = fileName;
    }
    this.readChooseFile(file);
  }

  resetTableExcelImport() {
    this.fileExcelUpload = '';
    this.dataFileUpload = '';
    this.headDataFileUpload = '';
  }

  handleDownloadExcelSample($event) {
    const fileName = 'Quanlykehoach-MauExcel';
    const url = 'assets/file/ExcelImport_New/InspectionPlan_Example.xlsx';
    const link = document.createElement('a');
    link.download = fileName;

    link.href = url;
    link.click();
    this.toast.success(
      this.translate.instant('inspection-plan-download-excel_success')
    );
  }
  private uploadInspectionPlan(file) {
    const formData = new FormData();
    formData.append('Name', 'InspectionPlan');
    formData.append('File', file);
    this.planService.importExcelPlan(formData).subscribe(
      (response) => {
        const result = response as ApiReturnModel;        
        this._exportResultModalComponent.openExceptColumns(
          this.excelFileData,
          result.data,
          ['#'],
          1
        );
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('inspection-plan-import-excel_success')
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

  readChooseFile(file) {
    if (!file) return;

    //read excel  with file reader & xlsx
    const reader: FileReader = new FileReader();
    reader.readAsBinaryString(file);
    reader.onload = (e: any) => {
      const binarystr: string = e.target.result;
      const wb: XLSX.WorkBook = XLSX.read(binarystr, { type: 'binary' });
      const wsname: string = wb.SheetNames[0];
      const ws: XLSX.WorkSheet = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      this.excelFileData = data;
      // this.excelFileData.shift();
    };
  }
}
