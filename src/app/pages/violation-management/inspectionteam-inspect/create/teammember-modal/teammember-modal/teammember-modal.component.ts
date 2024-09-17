import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { MainService } from '@app/core/services/main/main.service';
import { Participants } from '@app/pages/violation-management/shared/models/violation.model';
import { ModalSize } from '@app/shared/enums/modal-size.enum';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';
import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-teammember-modal',
  templateUrl: './teammember-modal.component.html',
  styleUrls: ['./teammember-modal.component.scss'],
})
export class TeammemberModalComponent implements OnInit {
  //#region  I/O
  @ViewChild('addParticipantModal') modal: any;
  @Input() isCreateModal: boolean = true;
  @Input() size: ModalSize;
  @Output() onCreate = new EventEmitter();
  @Output() onUpdate = new EventEmitter();
  //#region

  //#region  Variable
  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  modalReference: NgbModalRef;

  objClassSubCode: string = '';
  objClassCode: string = 'HAVParticipants';
  _returnData: object = {};
  objFields: ObjectFieldModel[] = [];

  showingData: Participants = new Participants();
  _notShowingEditor: string[] = [
    'id',
    'violation',
    'createdAt',
    'updatedAt',
    'appliedFields',
  ];
  //#endregion

  constructor(
    private mainService: MainService,
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    public toast: ToastrService,
    public basicService: BasicService,
    public translate: TranslateService,
    private _modalService: NgbModal
  ) {
    if (!this.size) this.size = ModalSize.MD;
  }

  //#region  life Cycle
  ngOnInit(): void {}

  //#endregion

  //#region  Data

  async loadObjFields() {
    this.objFields = await this._getObjFieldAsync(
      this.objClassCode,
      this.objClassSubCode
    );
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.objFields,
      this._notShowingEditor
    );
  }

  private _getObjFieldAsync(
    objClassCode: string,
    objClassSubCode: string
  ): Promise<any> {
    return this.mainService
      .getListObjFields(objClassCode, objClassSubCode, '')
      .pipe(
        map((rs: ApiReturnModel) => {
          if (rs.code === 0) {
            return rs.data;
          } else {
            if (!this.authService.checkInvalidResponse(rs)) {
              this.toast.error(rs.message);
            }
            throw new Error(rs.message);
          }
        }),
        catchError((error) => {
          this.toast.error(error.message);
          return throwError(error);
        })
      )
      .toPromise();
  }

  filterNotInputFields() {
    this._returnData = AutoFormProcess.FormatToShowing(
      this.showingData,
      this.isCreateModal,
      this.objFields,
      this._notShowingEditor
    );
  }

  //#endregion

  //#region  Event

  handleFormChange($event) {
    this._returnData = $event;
  }

  handleSubmit($event) {
    let requirementData = AutoFormProcess.checkDataRequirement(
      this._returnData
    );
    if (requirementData.isValid) {
      let data = AutoFormProcess.ProcessingDataToObject(this._returnData);
      if (this.isCreateModal) {
        this.onCreate.emit(data);
      } else {
        data['id'] = this.showingData.id;
        this.onUpdate.emit(data);
      }
      this.modalReference.close();
    } else {
      AutoFormProcess.showFieldErrors(
        requirementData,
        this.toast,
        this.translate
      );
    }
  }

  open(data?) {
    this.showingData = data;
    this.isCreateModal = !data;
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.loadObjFields();
  }

  handleClose($event) {
    this.modalReference.close();
  }
  //#endregion
}
