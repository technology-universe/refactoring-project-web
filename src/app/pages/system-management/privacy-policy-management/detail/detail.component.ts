import {
  Component,
  ElementRef,
  OnInit,
  Sanitizer,
  SecurityContext,
  ViewChild,
} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { BasicService } from '@app/core/services/basic/basic.service';
import { ObjectFieldModel } from '@app/shared/models/main.model';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { PopupConfig } from '@app/reused/shared/config/popup.config';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { PrivacyPolicyService } from '@app/core/services/terms-privacy-policy/privacy-policy.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss'],
})
export class DetailComponent implements OnInit {
  //#region Input, Output

  @ViewChild(ConfirmModalComponent) private _deleteModal: ConfirmModalComponent;
  @ViewChild('contentContainer') set contentContainer(value: ElementRef) {
    if (!value) return;
    value.nativeElement.innerHTML = this._domSanitizer.sanitize(
      SecurityContext.HTML,
      this.content
    );
  }

  //#endregion

  //#region Constant

  private readonly _OBJECT_CLASS = 'PrivacyPolicy';
  readonly ROUTE = '/system-management/privacy-policy';

  //#endregion

  //#region Variable

  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };

  notShowingEditorFields: string[] =
    PopupConfig.notShowingTermsAndPrivacyPolicyFields;

  showingData: any;
  dataId: string;

  listObjField: ObjectFieldModel[];

  title: string;
  subTitle: string;
  modalType: string;

  content: string;

  //#endregion

  //#region Constructor

  constructor(
    private _authService: AuthService,
    private _routerService: Router,
    private _toastrService: ToastrService,
    private _activatedRoute: ActivatedRoute,
    private _basicService: BasicService,
    private _layerListService: LayerListService,
    private _privacyPolicyService: PrivacyPolicyService,
    private _domSanitizer: DomSanitizer
  ) {
    this._activatedRoute.params.subscribe((params) => {
      this.dataId = params.id;
    });
  }

  //#endregion

  //#region Hook

  ngOnInit(): void {
    this._loadListObjField();
    this._getById(this.dataId);
  }

  //#endregion

  //#region Event

  handleOpenDeleteConfirmPopup() {
    this.title = 'terms_of_use-management_delete_title';
    this.subTitle = 'terms_of_use-management_delete_subtitle';
    this.modalType = 'delete';
    this._deleteModal.open(this.dataId);
  }

  handleSubmitDelete($event) {
    const id = $event as string;
    if (!id) return;

    this._delete(id);
  }

  handleGoToEditPage() {
    this._routerService.navigate([this.ROUTE, 'update', this.dataId], {
      queryParams: {},
    });
  }

  handleBack() {
    this._backToMain();
  }

  //#endregion

  //#region Method

  private _backToMain() {
    this._basicService.backToPreviousPage(this.ROUTE);
  }

  //#endregion

  //#region Data

  private _loadListObjField() {
    this._layerListService.getLayerFields(this._OBJECT_CLASS, '').subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.listObjField = result.data;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _getById(id: string) {
    this._privacyPolicyService.getById(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.showingData = result.data;
          this.content = decodeURIComponent(this.showingData?.content ?? '');
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  private _delete(id: string) {
    this._deleteModal.close();
    this._privacyPolicyService.delete(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastrService.success(result.message);
          this._backToMain();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastrService.error(result.message);
        }
      },
      (error) => {
        this._toastrService.error(error.message);
      }
    );
  }

  //#endregion
}
