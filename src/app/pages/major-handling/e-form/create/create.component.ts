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
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { EFormService } from '../../shared/services/e-form.service';
import { ProcStepEFormModel } from '../../shared/models/e-form.model';
import { FileUploadComponent } from '@reused/file-upload/file-upload.component';
import { BPService } from '../../shared/services/bp.service';
import {
  AdmstrProcedSectorModel,
  AdmstrProcedModel,
  ProcStepModel,
} from '../../shared/models/bp.model';
import { FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { FileUploadService } from '@app/pages/zoning-management-ol/shared/services/file-upload.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
})
export class CreateComponent implements OnInit {
  code: string = 'PBProcStepEForm';
  subCode: string = '';
  objFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = [
    'createdat',
    'updatedat',
    'id',
    'filetemplateurl',
    'procstep',
  ];

  isCreatePage: boolean = true;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  showingData: ProcStepEFormModel = new ProcStepEFormModel();
  _returnData: object = {};

  _totalAdmstrProcedSectors: AdmstrProcedSectorModel[] = [];
  availableAdmstrProceds: AdmstrProcedModel[] = [];
  selectedAdmstrProcedSector: AdmstrProcedSectorModel =
    new AdmstrProcedSectorModel();
  selectedAdmstrProced: AdmstrProcedModel = new AdmstrProcedModel();
  selectedProcStep: ProcStepModel = new ProcStepModel();

  //file
  file: FilesUploadModelV2;
  fileUrl: string = '';
  fileTemp: File;
  fileUploadName: string = ''; // name file chosed
  fileTypeCode: string = 'E-Form';

  @ViewChild(FileUploadComponent) _uploadFileModal: FileUploadComponent;

  constructor(
    private fileUploadService: FileUploadService,
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private eFormService: EFormService,
    private bpService: BPService
  ) {
    this.activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  ngOnInit(): void {
    this.checkPageType();
    this.getListAdmstrProcedSectors();
  }

  checkPageType() {
    // file
    this.fileTemp = null;
    this.fileUploadName = '';

    if (this.dataId) this.isCreatePage = false;
    else this.isCreatePage = true;
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.objFields = result.data.filter(
            (field) =>
              field?.[
                this.isCreatePage
                  ? ObjectFieldShowType.Create
                  : ObjectFieldShowType.Update
              ]
          );
          if (this.isCreatePage) {
            this.selectedAdmstrProcedSector = {
              code: '',
              name: '',
              lgspId: '',
              syncStatus: '',
              syncDate: '',
              id: '',
            };
            this.selectedAdmstrProced = {
              code: '',
              name: '',
              admstrProcedSectorId: '',
              lgspId: '',
              syncStatus: '',
              syncDate: '',
              sectorName: '',
              admstrSectorLgspId: '',
              resolvedDate: '',
              attachedFile: null,
              id: '',
            };
            this.showingData = new ProcStepEFormModel();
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
    this.eFormService.readProcStepEForm(id).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.fileUrl = this.showingData.fileTemplateURL
            ? this.showingData.fileTemplateURL
            : '';
          this.fileUploadName = this.fileUrl;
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
    this.basicService.backToPreviousPage(`major-handling/e-form`);
  }

  //#region Auto Form
  renderTableNameByCode(code: string) {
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

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreatePage,
      this.objFields,
      this._notShowingEditorFields
    );
  }

  onFormChange($event) {
    this._returnData = $event;
  }
  //#endregion

  //#region Lĩnh vực & Thủ tục
  getListAdmstrProcedSectors() {
    this.bpService.listAdmstrProcedSectors('').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._totalAdmstrProcedSectors = result.data;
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

  // Thủ tục hành chính
  getListAdmstrProcedsByAPSId(admstrProcedSectorId: string) {
    this.bpService
      .listAdmstrProcedsByAdmstrProcedSectorId(admstrProcedSectorId)
      .subscribe(
        (rs) => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.availableAdmstrProceds = result.data;
            // this.titleSelectedAdmstrProced = this.selectedAdmstrProced.name;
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

  onChangeAPS($event) {
    this.selectedAdmstrProcedSector = $event.data;
    this.availableAdmstrProceds = [];
    this.selectedAdmstrProced = {
      code: '',
      name: '',
      admstrProcedSectorId: '',
      lgspId: '',
      syncStatus: '',
      syncDate: '',
      sectorName: '',
      admstrSectorLgspId: '',
      resolvedDate: '',
      attachedFile: null,
      id: '',
    };
    this.getListAdmstrProcedsByAPSId(this.selectedAdmstrProcedSector.id);
  }

  onChangeAP($event) {
    this.selectedAdmstrProced = $event.data;
    this.getListProcStep(
      this.selectedAdmstrProcedSector.id,
      this.selectedAdmstrProced.id
    );
  }

  getListProcStep(apsId: string, apId: string) {
    this.bpService.listProcSteps(apsId, apId, '').subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          let listProcSteps = result.data as ProcStepModel[];
          for (let procStep of listProcSteps) {
            if (procStep.baseStep.code == 'DOC_HANDLE')
              this.selectedProcStep = procStep;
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
  //#endregion

  //#region submit data
  submit() {
    if (this.isCreatePage) {
      if (!this.selectedProcStep.id)
        this.toast.error(
          this.translate.instant('busi-proc-config-selection_required')
        );
      else {
        this.handleSubmit();
      }
    } else {
      this.handleSubmit();
    }
  }

  handleSubmit() {
    if (this.fileTemp) {
      this.fileUploadService
        .uploadFile(this.fileTemp, this.fileTypeCode)
        .subscribe(
          (rs) => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
              this.file = result.data[0];
              this.fileUrl = this.file.downloadFileURI;
              this.action();
            } else {
              if (!this.authService.checkInvalidResponse(result))
                this.toast.error(result.message);
            }
          },
          (error) => {
            this.toast.error(error.message);
          }
        );
    } else {
      this.action();
    }
  }
  action() {
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this.isCreatePage) {
      data['FileTemplateUrl'] = this.fileUrl;
      data['ProcStep'] = {
        id: this.selectedProcStep.id,
      };
      this.create(data);
    } else {
      data['FileTemplateUrl'] = this.fileUrl;
      this.update(this.dataId, data);
    }
  }
  create(data) {
    this.eFormService.createProcStepEForm(data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('busi-proc-e_form_create_success')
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
    this.eFormService.updateProcStepEForm(id, data).subscribe(
      (rs) => {
        let result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.toast.success(
            this.translate.instant('busi-proc-e_form_update_success')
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

  openUploadFileModal() {
    this._uploadFileModal.open();
  }

  onUploadFile($event) {
    const file = $event;
    if (!file) return;
    this.fileTemp = file;
    this.fileUploadName = this.fileTemp.name;
    this._uploadFileModal.close();
  }
}
