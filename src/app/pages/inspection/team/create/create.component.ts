import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { BasicService } from '@core/services/basic/basic.service';
import { AutoFormProcess } from "@core/lib/auto-form-process";
import { MainService } from '@core/services/main/main.service';
import { InspectionTeamModel } from '../../shared/models/team.model';
import { TeamService } from '../../shared/services/team.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { InspectionPlanModel } from '../../shared/models/plan.model';
import { PlanService } from '../../shared/services/plan.service';
import { Basic } from '@core/lib/basic';
import { FileUploadModalComponent } from '@app/reused/file-upload-modal/file-upload-modal.component';
import { FilesUploadModel, FilesUploadModelV2 } from '@app/reused/shared/models/reused.model';
import { ObjClassModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { SelectboxWSearchComponent } from '@app/reused/selectbox-w-search/selectbox-w-search.component';

@Component({
  selector: 'app-create',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent implements OnInit {
  @ViewChild('attachTextFile') _uploadAttachFile: FileUploadModalComponent;
  @ViewChild("selectboxYearListId") _selectboxYearList: SelectboxWSearchComponent;
  @ViewChild("selectboxObjClass") _selectboxObjClass: SelectboxWSearchComponent;
  @ViewChild("selectboxPlanId") _selectboxPlan: SelectboxWSearchComponent;

  // file
  fileUpload: File[] = [];
  fileUploaded: FilesUploadModelV2[] = [];

  inspectionFileType: string = "InspectionDoc";
  code: string = "InspectionTeam";
  planCode: string = "InspectionPlan";
  subCode: string = "";
  objFields: ObjectFieldModel[] = [];
  planObjFields: ObjectFieldModel[] = [];
  _notShowingEditorFields: string[] = ["createdat", "updatedat", "id", "plan"];
  _showingPlanFields: string[] = ["code", "targets", "objects", "fields", "type", "period", "start", "end"];

  isLoadFirst: boolean = true;
  isDisabledSelectBox: boolean = false;
  isCreatePage: boolean = true;
  isShowLoading: boolean = false;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = "";
  showingData: InspectionTeamModel = new InspectionTeamModel;
  _returnData: object = {};

  listPlans: InspectionPlanModel[] = [];
  selectedPlanId: string = "";
  selectedPlan: InspectionPlanModel = new InspectionPlanModel;

  //#region edit feature instance
  selectedField: any = {};
  selectedYear: any = {};
  yearValue: string = "";
  yearsList: any[] = [];
  objClassList: any[] = [];
  currentObjClass: ObjClassModel = new ObjClassModel;
  objClassCode: string = "";
  //#endregion edit feature instance

  constructor(private mainService: MainService, private authService: AuthService, private activatedRoute: ActivatedRoute,
    public toast: ToastrService, public basicService: BasicService, public translate: TranslateService, private teamService: TeamService,
    private planService: PlanService, private layerListService: LayerListService) {
    this.activatedRoute.params.subscribe(params => {
      this.dataId = params.id;
    })
  }

  ngOnInit(): void {
    this.checkPageType();
    this.loadYears();
    this.loadObjClassData();
  }
  
  // ngAfterViewInit(): void {
  //   let selectedYear = this.yearsList.filter((item) => item.id === this.yearValue)[0];
  //   if (selectedYear) {
  //     this._selectboxYearList.selectedRow(selectedYear);
  //   } else {
  //     this._selectboxYearList.selectedRow(this.objClassList[0]);
  //   }
  // }

  checkPageType() {
    if (this.dataId) {
      this.isCreatePage = false;
    }
    else {
      this.isCreatePage = true;
    }
    this.loadObjFields();
  }

  loadObjFields() {
    this.mainService.getListObjFields(this.code, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objFields = result.data;
        if (this.isCreatePage) {
          this.showingData = new InspectionTeamModel;
          this.filterNotInputFields();
        }
        else {
          this.loadData(this.dataId);
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })

    this.mainService.getListObjFields(this.planCode, this.subCode, "").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.planObjFields = result.data;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadData(id: string) {
    this.teamService.readInspectionTeam(id).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.showingData = result.data;
        if (this.showingData?.plan?.start) {
          this.yearValue = this.showingData?.plan?.start.split("-")[0];
          let selectedYear = this.yearsList.filter((item) => item.id === this.yearValue)[0];
          if (selectedYear) {
            this._selectboxYearList.selectedRow(selectedYear);
          } else {
            this._selectboxYearList.selectedRow(this.yearsList[0]);
          }
        }
        this.objClassCode = this.showingData?.plan?.fields?.code;
        let selectedObjClass = this.objClassList.filter((item) => item.code === this.objClassCode)[0];
        if (selectedObjClass) {
          this._selectboxObjClass.selectedRow(selectedObjClass);
        } else {
          this._selectboxObjClass.selectedRow(this.objClassList[0]);
        }
        this.selectedPlanId = this.showingData.plan ? this.showingData.plan.id : "";
        this.selectedPlan = this.showingData.plan ? this.showingData.plan : new InspectionPlanModel;
        this.setValue(this.selectedPlan);
        this.filterNotInputFields();
        let item = result.data?.files;
        if (item?.length > 0) {
          this.fileUploaded.push({
            fileURL:item[0].fileURL,
            downloadFileURI: item[0].fileURL,
            fileName: item[0].fileName,
            name: item[0].name,
            type: item[0].fileType,
            fileSize: item[0].fileSize,
          });
        }
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  loadListPlans() {
    let fieldsCode = '';
    let year = '';
    if (this.selectedField.code) {
      fieldsCode = this.selectedField.code
    }
    if (this.selectedYear.id) {
      year = this.selectedYear.id;
    }
    this.planService.getListInspectionPlans(fieldsCode, year).subscribe(rs => {
      this.isDisabledSelectBox = false;
      this.isLoadFirst = false;
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.listPlans = result.data;
        for (let plan of this.listPlans) {
          let type = (plan.type && plan.type.name) ? plan.type.name : this.translate.instant("inspection-team-type_name");
          let fields = (plan.fields && plan.fields.name) ? plan.fields.name : this.translate.instant("inspection-team-fields_name");
          let period = plan.period ? plan.period : "";
          plan.name = this.translate.instant("inspection-team-name").replace("{Type}", type).replace("{Fields}", fields).replace("{Period}", period);
        }

        if (!this.isCreatePage && this.selectedPlan.code) {
          let selectedPlan = this.listPlans.filter((item) => item.code === this.selectedPlan.code)[0];
          if (selectedPlan) this._selectboxPlan.selectedRow(selectedPlan);
          else this._selectboxPlan.refresh();
        } else {
          this._selectboxPlan.refresh();
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.isDisabledSelectBox = false;
      this.toast.error(error.message);
    });
  }

  back() {
    this.basicService.backToPreviousPage(`inspection/team`);
  }

  setValue(data) {
    for (let item of this.planObjFields) {
      for (const [key, value] of Object.entries(data)) {
        if (item.code.toLowerCase() === key.toLowerCase()) item.value = value;
      }
    }
  }

  //#region Auto Form
  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(this.showingData, this.isCreatePage, this.objFields, this._notShowingEditorFields);
  }

  onFormChange($event) {
    this._returnData = $event;
  }

  onSelectPlan($event) {
    this.selectedPlanId = $event.id;
    if (this.selectedPlanId) {
      this.selectedPlan = $event.data;
      this.setValue(this.selectedPlan);
    } else {
      this.selectedPlan = new InspectionPlanModel;
    }
  }

  formatDateTime(date: string) {
    return Basic.formatDateTime(date);
  }

  renderTableNameByCode(code: string) {
    let objField = new ObjectFieldModel;
    for (let field of this.planObjFields) {
      if (field.code === code) {
        objField = field;
        break;
      }
    }
    if (objField.name) return objField.name;
    else return code;
  }
  //#endregion

  openAttachDocFileModal() {
    let modalTitle = "Đính kèm file văn bản";
    let title = "";
    let subTitle = "";
    this._uploadAttachFile.open(modalTitle, title, subTitle);
  }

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
  
  handleSubmit(){
    let requirementData = AutoFormProcess.checkDataRequirement(this._returnData);
    if (requirementData.isValid) {
      if(this.fileUpload.length > 0){
        this.planService.uploadFile(this.fileUpload, this.inspectionFileType).subscribe(rs => {
          let result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.fileUploaded.forEach(fud => {
              if(!fud.fileURL){
                fud.fileURL = result.data.find(rf => rf.name == fud.fileName)?.downloadFileURI;
              }
            })
            this.submitData();
          } else{
            if (!this.authService.checkInvalidResponse(result)) {
              this.toast.error(result.message);
            }
          } 
        }, error => {
          this.toast.error(error.message);
        })
      }else{
        this.fileUploaded = this.fileUploaded.filter((item) => item.fileURL !== null);
        this.submitData();
      }
    }else{
      let fields = requirementData.invalidFields.join(", ");
      this.toast.error(this.translate.instant("popup-editor-error_required").replace('{fields}', fields))
    }
  }

  submitData(){
    let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
    if (this.selectedPlan.id) {
      data["Plan"] = {
        code: this.selectedPlan.code
      }
    }
    if (this.fileUploaded.length > 0) {
      let item = this.fileUploaded[0];
      data["Files"] = [{
        "InspectionPlanCode": data["Code"],
        "FileName": item.fileName,
        "Name": item.name,
        "FileSize": item.fileSize.toString(),
        "FileType": this.inspectionFileType,
        "FileURL": item.fileURL
      }]
    } else {
      data["Files"] = [];
    }
    if (this.isCreatePage) this.create(data)
    else this.update(this.dataId, data)
  }

  submit() {
    this.handleSubmit();
  }

  create(data) {
    this.teamService.createInspectionTeam(data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-create_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }

  update(id: string, data) {
    this.teamService.updateInspectionTeam(id, data).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.toast.success(this.translate.instant("inspection-team-update_success"));
        this.back();
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion

  //#region edit feature
  loadYears() {
    this.yearsList = this.basicService.getYearsList(true);
  }

  onChangeYear($event) {
    this.selectedYear = $event.data;
    this.yearValue = this.selectedYear.id;
    this.isDisabledSelectBox = true;
    this._selectboxPlan.refresh();
    if (!this.isLoadFirst) this.loadListPlans();
  }

  onSelectField($event) {
    this.selectedField = $event.data;
    this.isDisabledSelectBox = true;
    this._selectboxPlan.refresh();
    this.loadListPlans();
  }

  loadObjClassData() {
    this.mainService.getObjClassByCodeAndSubCode(this.code, this.subCode).subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.currentObjClass = result.data[0] as ObjClassModel;
      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    });

    this.layerListService.getList("").subscribe(rs => {
      let result = rs as ApiReturnModel;
      if (result.code == 0) {
        this.objClassList = result.data;
        this.objClassList.unshift({
          code: "",
          codeOnDb: "",
          funcModuleCode: "",
          hasPerm: 1,
          hasShape: 0,
          iconUrl: "",
          id: "",
          layerUrl: "",
          name: "Tất cả lĩnh vực",
          nameEn: "",
          subCode: ""
        });

        if (this.isCreatePage) {
          // select fields
          let selectedObjClass = this.objClassList.filter((item) => item.code === this.objClassCode)[0];
          if (selectedObjClass) {
            this._selectboxObjClass.selectedRow(selectedObjClass);
          } else {
            this._selectboxObjClass.selectedRow(this.objClassList[0]);
          }

          // select years
          let selectedYear = this.yearsList.filter((item) => item.id === this.yearValue)[0];
          if (selectedYear) {
            this._selectboxYearList.selectedRow(selectedYear);
          } else {
            this._selectboxYearList.selectedRow(this.objClassList[0]);
          }
        }

      } else {
        if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
      }
    }, error => {
      this.toast.error(error.message);
    })
  }
  //#endregion edit feature
}
