import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
  Input,
  TemplateRef,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiReturnModel } from '@shared/models/global.model';
import { AuthService } from '@app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { TranslateService } from '@ngx-translate/core';
import { MainService } from '@core/services/main/main.service';
import { ESRReportFormVariable } from '@app/shared/models/main.model';
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from '@ng-bootstrap/ng-bootstrap';
import { MathFormulaType } from '@app/shared/enums/math-formula-type';
import { LayerFieldsModel } from '@app/shared/models/layerlist.model';
import { FormulaModel } from '@app/shared/models/formula.model';

@Component({
  selector: 'design-input-modal',
  templateUrl: './create-input.component.html',
  styleUrls: ['./create-input.component.scss'],
})
export class CreateInputComponent implements OnInit {
  //#region Input, Output

  @ViewChild('actionEFormInputModal') modal: TemplateRef<any>;

  @Output() onActionSuccess = new EventEmitter<object>();
  @Input() size: string;

  //#endregion

  //#region Constant

  //#endregion

  //#region Variable

  form: FormGroup;
  get id() {
    return this.form.get('id');
  }
  get code() {
    return this.form.get('code');
  }
  get name() {
    return this.form.get('name');
  }
  get mathFormula() {
    return this.form.get('mathFormula');
  }
  get description() {
    return this.form.get('description');
  }
  get reportFormCode() {
    return this.form.get('reportFormCode');
  }

  closeResult: string;
  modalReference: NgbModalRef;

  isCreateModal: boolean = true;
  actionType: string;
  scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  tagModels: FormulaModel<any>[] = [];
  previewResult: string;

  //#endregion

  //#region Constructor

  constructor(
    private _mainService: MainService,
    private _authService: AuthService,
    private _modalService: NgbModal,
    private _toastService: ToastrService,
    private _translateService: TranslateService
  ) {
    if (!this.size) this.size = 'xl';
    this.form = new FormGroup({
      id: new FormControl(null),
      code: new FormControl('', [Validators.required]),
      name: new FormControl('', [Validators.required]),
      mathFormula: new FormControl('', []),
      description: new FormControl('', []),
      reportFormCode: new FormControl(null, []),
    });
  }

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  //#endregion

  //#region Data

  create(data: ESRReportFormVariable) {
    this._mainService.ESRReportFormVariable_Create(data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-design_create_success'
            )
          );
          this.handleClose();
          this.onActionSuccess.emit();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  update(id: string, data: ESRReportFormVariable) {
    this._mainService.ESRReportFormVariable_Update(id, data).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this._toastService.success(
            this._translateService.instant(
              'report_form_management-design_update_success'
            )
          );
          this.handleClose();
          this.onActionSuccess.emit();
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  preview(id: string) {
    this._mainService.ESRReportFormVariable_PreviewById(id).subscribe(
      (rs) => {
        const result = rs as ApiReturnModel;
        if (result.code == 0) {
          this.previewResult = result.data;
        } else {
          if (!this._authService.checkInvalidResponse(result))
            this._toastService.error(result.message);
        }
      },
      (error) => {
        this._toastService.error(error.message);
      }
    );
  }

  //#endregion

  //#region Event

  handleSubmit() {
    const data = this.form.value;

    if (this.tagModels?.length > 0) {
      const firstTagType = this.tagModels[0].type;
      const lastTagType = this.tagModels[this.tagModels.length - 1].type;
      if (
        firstTagType === MathFormulaType.Operator ||
        lastTagType === MathFormulaType.Operator ||
        lastTagType === MathFormulaType.GroupOpen
      ) {
        const message = this._translateService.instant(
          'report_form_management-title-math_formula-incorrect'
        );
        this._toastService.warning(message);
        return;
      }

      const tagGroupOpenModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupOpen
      );
      const tagGroupCloseModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupClose
      );

      if (tagGroupOpenModels?.length !== tagGroupCloseModels?.length) {
        const message = this._translateService.instant(
          'report_form_management-title-math_formula-incorrect'
        );
        this._toastService.warning(message);
        return;
      }
    }

    if (this.isCreateModal) this.create(data);
    else this.update(this.id.value, data);
  }

  handlePreview() {
    const data = this.form.value;

    if (this.tagModels?.length > 0) {
      const firstTagType = this.tagModels[0].type;
      const lastTagType = this.tagModels[this.tagModels.length - 1].type;
      if (
        firstTagType === MathFormulaType.Operator ||
        lastTagType === MathFormulaType.Operator ||
        lastTagType === MathFormulaType.GroupOpen
      ) {
        const message = this._translateService.instant(
          'report_form_management-title-math_formula-incorrect'
        );
        this._toastService.warning(message);
        return;
      }

      const tagGroupOpenModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupOpen
      );
      const tagGroupCloseModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupClose
      );

      if (tagGroupOpenModels?.length !== tagGroupCloseModels?.length) {
        const message = this._translateService.instant(
          'report_form_management-title-math_formula-incorrect'
        );
        this._toastService.warning(message);
        return;
      }
    }

    // TODO: Thực hiện chức năng Xem trước công thức
    this._toastService.info('Tính năng đang trong quá trình phát triển!');
  }

  handleClose() {
    this.modalReference.close();
  }

  handleFormulaChange($event) {
    this.tagModels = $event as FormulaModel<any>[];

    const mathFormulaArray = this.tagModels.map((tagModel) => {
      const mathFormulaType = tagModel.type;
      let formula;
      switch (mathFormulaType) {
        case MathFormulaType.ObjClass:
          const layerFieldsModel = tagModel.value as LayerFieldsModel;
          formula = layerFieldsModel.id;
          break;

        case MathFormulaType.Number:
        case MathFormulaType.Operator:
        case MathFormulaType.GroupOpen:
        case MathFormulaType.GroupClose:
          formula = tagModel.value;
          break;
      }
      return formula;
    });

    const mathFormula = mathFormulaArray
      .filter((element) => {
        const number = Number(element);
        return (!isNaN(number) && element !== null) || element;
      })
      .join('|');

    this.mathFormula.setValue(mathFormula);
  }

  //#endregion

  //#region Method

  open(data: ESRReportFormVariable, actionType: string) {
    this.modalReference = this._modalService.open(this.modal, {
      ariaLabelledBy: 'modal-basic-title',
      centered: false,
      size: this.size,
    });
    this.modalReference.result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
    this.actionType = actionType;
    this.checkActionType(data);
    this.previewResult = '';
  }

  checkActionType(data: ESRReportFormVariable) {
    if (!data) return;
    this.form.reset();
    if (this.actionType === 'create') {
      this.isCreateModal = true;
      this.reportFormCode.setValue(data?.reportFormCode ?? null);
    } else if (this.actionType === 'update') {
      this.isCreateModal = false;
      this.form.setValue({
        id: data.id,
        code: data.code,
        name: data.name,
        mathFormula: data.mathFormula,
        description: data?.description ?? null,
        reportFormCode: data?.reportFormCode ?? null,
      });
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  //#endregion
}
