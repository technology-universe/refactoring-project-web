import { Component, OnInit, ViewChild } from '@angular/core';
import { LayerListModel } from '@shared/models/layerlist.model';
import { ActivatedRoute } from '@angular/router';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { BasicService } from '@core/services/basic/basic.service';
import { ObjFieldDynModel } from '@app/shared/models/main.model';
import { combineLatest } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ExtendedDataService } from '../../../shared/services/extended-data.service';
import { ObjectFieldShowType } from '@app/shared/enums/object-field-show-type.enum';
import { ViewAttachFileModalComponent } from '@app/reused/view-attach-file-modal/view-attach-file-modal.component';
@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output
  @ViewChild(ViewAttachFileModalComponent)
   _viewAttachFileModal: ViewAttachFileModalComponent;

  //#endregion

  //#region Constant

  readonly ROUTE_EXTEND_ROOT = 'data-management/extended';

  //#endregion

  //#region Variable

  get objClass() {
    return this._basicService?.listObjClass?.find(
      (objClass) => objClass.code === this.objClassCode
    );
  }
  objClassCode: string;
  objFields: ObjFieldDynModel[] = [];

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  dataId: string = '';
  showingData: any;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _activatedRoute: ActivatedRoute,
    private _toastrService: ToastrService,
    private _basicService: BasicService,
    private _extendedDataService: ExtendedDataService
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.objClassCode = params.code;
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {
    combineLatest([this._loadObjFields(), this._loadData()]).subscribe(
      (rs) => {
        // this._basicService.convertViewDataToEditData(
        //   this.showingData,
        //   this.objFields
        // );
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleBack($event) {
    this.back();
  }
  handleOpenDocViewer(srcUrl: string) {
    this._viewAttachFileModal.open(srcUrl);
  }
  //#endregion

  //#region Data

  private _loadObjFields() {
    return this._extendedDataService
      .getListObjFieldsByCode(this.objClassCode)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.objFields = result.data;
            this.objFields = this.objFields.filter(
              (objField) =>
                objField?.componentUI && objField?.[ObjectFieldShowType.View]
            );
          } else {
            if (!this._authService.checkInvalidResponse(result))
              this._toastrService.error(result.message);
          }
        })
      );
  }

  private _loadData() {
    return this._extendedDataService
      .getDetailById(this.objClassCode, this.dataId)
      .pipe(
        tap((rs) => {
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.showingData = result.data;
          }
        })
      );
  }
  getAttachFiles() {
    const attachedFiles =
      this.showingData?.files?.map((attachedFile) => ({
        downloadFileURI: attachedFile.fileURL,
        fileName: attachedFile.fileName,
        name: attachedFile.name,
        type: attachedFile.fileType,
        fileSize: attachedFile.fileSize,
      })) ?? [];

    return attachedFiles;
  }

  //#endregion

  //#region Method

  back() {
    const urls = [this.ROUTE_EXTEND_ROOT, this.objClassCode];
    this._basicService.backToPreviousPage(
      urls?.filter((item) => item !== undefined && item !== null)?.join('/')
    );
  }
  checkObjClassCode(code: string){
    if(code == "NewRuralCriteria04")
      return true;
    return false;
  }
  //#endregion
}
