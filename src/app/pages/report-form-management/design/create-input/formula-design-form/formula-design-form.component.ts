import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import {
  LayerListModel,
  LayerFieldsModel,
  ObjClassEvent,
} from '@app/shared/models/layerlist.model';
import { TagInputComponent } from 'ngx-chips';
import { ObjFieldConfigComponent } from './obj-field-config/obj-field-config.component';
import { ObjClassModel } from '@app/shared/models/main.model';
import { MathFormulaType } from '@app/shared/enums/math-formula-type.enum';
import { AuthService } from '@app/core/services/auth/auth.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { ToastrService } from 'ngx-toastr';
import { FormulaModel } from '@app/shared/models/formula.model';
import { MainService } from '@app/core/services/main/main.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'formula-design-form',
  templateUrl: './formula-design-form.component.html',
  styleUrls: ['./formula-design-form.component.scss'],
})
export class FormulaDesignFormComponent implements OnInit {
  //#region Input, Output

  @ViewChild('chips') chips: TagInputComponent;
  @ViewChild(ObjFieldConfigComponent)
  _objFieldConfigComponent: ObjFieldConfigComponent;

  @Input() id: string;
  @Input() set mathFormula(value: string) {
    if (!value) return;
    if (this._tagModels?.length === 0) {
      const mathFormulaArray = value?.split('|');
      if (mathFormulaArray?.length > 0) {
        Promise.all(
          mathFormulaArray.map(async (element, index): Promise<any> => {
            const readonly = index < mathFormulaArray.length - 1;

            // Group
            if (['AVG(', '(', ')'].includes(element)) {
              const result: FormulaModel<string> = {
                display: element,
                value: element,
                readonly: readonly,
                type:
                  element === '(' || element === 'AVG('
                    ? MathFormulaType.GroupOpen
                    : MathFormulaType.GroupClose,
              };
              return result;
            }

            // Operator
            if (['+', '-', '*', '/'].includes(element)) {
              const result: FormulaModel<string> = {
                display: element,
                value: element,
                readonly: readonly,
                type: MathFormulaType.Operator,
              };
              return result;
            }

            // Number
            const number = Number(element);
            if (!isNaN(number)) {
              const result: FormulaModel<number> = {
                display: number?.toString() ?? '',
                value: number,
                readonly: readonly,
                type: MathFormulaType.Number,
              };
              return result;
            }

            // ObjClass
            const response = (await this.getById(element)) as ApiReturnModel;
            const data = response.data as LayerFieldsModel;
            const result: FormulaModel<LayerFieldsModel> = {
              display: data.name,
              value: data,
              readonly: readonly,
              type: MathFormulaType.ObjClass,
            };
            return result;
          })
        ).then((result) => (this._tagModels = result));
      }
    }
  }

  @Output() onFormulaChange = new EventEmitter<FormulaModel<any>[]>();

  //#endregion

  //#region Constant

  private readonly DATA_TYPE: string = 'double,int';

  //#endregion

  //#region Variable

  set tagModels(value: FormulaModel<any>[]) {
    this._tagModels = value;
    this.onFormulaChange.emit(value);
  }
  get tagModels(): FormulaModel<any>[] {
    return this._tagModels;
  }
  private _tagModels: FormulaModel<any>[] = [];

  //url
  sort: string = 'desc';
  sortBy: string = 'createdAt';

  selectedLayer: LayerListModel;
  layerAttributes: LayerFieldsModel[] = [];
  isShowLoading: boolean = false;
  selectedObjClass: LayerListModel;
  previewResult = '';

  //#endregion

  //#region Constructor

  constructor(
    private _cd: ChangeDetectorRef,
    private _authService: AuthService,
    private _layerListService: LayerListService,
    private _toastService: ToastrService,
    private _mainService: MainService,
    private _translateService: TranslateService
  ) {}

  //#endregion

  //#region Lifecycle Hook

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (this.chips?.inputForm) {
      this.chips.inputForm.disabled = true;
      this._cd.detectChanges();
    }
  }

  //#endregion

  //#region Data

  getList(
    layerCode: string,
    layerSubCode: string,
    searchKey: string,
    dataType: string
  ) {
    this.isShowLoading = true;
    this._layerListService
      .getLayerFieldsByDataType(layerCode, layerSubCode, searchKey, dataType)
      .subscribe(
        (rs) => {
          this.isShowLoading = false;
          const result = rs as ApiReturnModel;
          if (result.code == 0) {
            this.layerAttributes = result.data as LayerFieldsModel[];
            this.layerAttributes = this.layerAttributes.filter(
              (attr) => attr.componentUI !== 'TextView'
            );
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

  async getById(id) {
    return await this._layerListService.getLayerFieldDetail(id).toPromise();
  }

  // preview(id: string) {
  //   this._mainService.ESRReportFormVariable_PreviewById(id).subscribe(
  //     (rs) => {
  //       const result = rs as ApiReturnModel;
  //       if (result.code == 0) {
  //         this.previewResult = result.data;
  //       } else {
  //         if (!this._authService.checkInvalidResponse(result))
  //           this._toastService.error(result.message);
  //       }
  //     },
  //     (error) => {
  //       this._toastService.error(error.message);
  //     }
  //   );
  // }

  quickPreview() {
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

    this._mainService.quickCalculateMathFormula({ mathFormula }).subscribe(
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

  handleSelectedObjClass(data: ObjClassEvent) {
    this.selectedObjClass = data.objClass;
    this.publishEventToObjFieldConfig(this.selectedObjClass);
  }

  handleSelectRow($event) {
    const selectedRow = $event as ObjClassModel;
    if (this.tagModels?.length > 0) {
      const lastTag = this.tagModels[this.tagModels.length - 1];
      if (lastTag.type === MathFormulaType.ObjClass) {
        lastTag.display = selectedRow.name;
        lastTag.value = selectedRow;
        this.onFormulaChange.emit(this.tagModels);
      }
      if (
        lastTag.type !== MathFormulaType.Operator &&
        lastTag.type !== MathFormulaType.GroupOpen
      )
        return;
    }
    if (selectedRow) {
      this.addTag(selectedRow.name, selectedRow, MathFormulaType.ObjClass);
    }
  }

  handleRemove($event) {
    if (!this.tagModels?.length) return;
    this.tagModels[this.tagModels.length - 1].readonly = false;
  }

  handleSelectNumber($event) {
    if (this.tagModels?.length > 0) {
      const lastTag = this.tagModels[this.tagModels.length - 1];
      if (
        lastTag.type === MathFormulaType.GroupOpen &&
        lastTag.value === 'AVG('
      ) {
        this._toastService.warning(
          'Hàm tính trung bình chỉ áp dụng cho Thuộc tính'
        );
        return;
      }
      if (lastTag.type === MathFormulaType.GroupClose) return;
      if (lastTag.type === MathFormulaType.Number) {
        let stringValue = lastTag.value;
        if ($event === '-') {
          stringValue = $event + stringValue;
          stringValue = stringValue.replace('--', '');
        } else {
          stringValue += $event?.toString() ?? '';
          stringValue = stringValue.replace('..', '');
        }
        lastTag.display = stringValue;
        lastTag.value = stringValue;
        this.onFormulaChange.emit(this.tagModels);
        return;
      } else if (lastTag.type === MathFormulaType.ObjClass) return;
    }
    this.addTag($event, $event, MathFormulaType.Number);
  }

  handleSelectOperator($event) {
    if (this.tagModels?.length === 0) return;
    if (this.tagModels?.length > 1) {
      // AVG( ObjClass ')'
      const lastTag = this.tagModels[this.tagModels.length - 2];

      if (
        lastTag.type === MathFormulaType.GroupOpen &&
        lastTag.value === 'AVG('
      ) {
        this._toastService.warning(
          'Hàm tính trung bình chỉ áp dụng cho duy nhất một Thuộc tính'
        );
        return;
      }
    }
    if (this.tagModels?.length > 0) {
      const lastTag = this.tagModels[this.tagModels.length - 1];
      if (lastTag.type === MathFormulaType.GroupOpen) return;
      if (lastTag.type === MathFormulaType.Operator) {
        lastTag.display = $event;
        lastTag.value = $event;
        this.onFormulaChange.emit(this.tagModels);
        return;
      }
    }
    this.addTag($event, $event, MathFormulaType.Operator);
  }

  handleSelectGroupOpen($event) {
    if (this.tagModels?.length === 0) {
      this.addTag($event, $event, MathFormulaType.GroupOpen);
      return;
    }
    if (this.tagModels?.length > 0) {
      // (, +(, ((
      const lastTag = this.tagModels[this.tagModels.length - 1];

      if (
        lastTag.type === MathFormulaType.GroupOpen &&
        lastTag.value === 'AVG('
      ) {
        this._toastService.warning(
          'Hàm tính trung bình chỉ áp dụng cho Thuộc tính'
        );
        return;
      }

      if (
        lastTag.type === MathFormulaType.Operator ||
        lastTag.type === MathFormulaType.GroupOpen
      ) {
        this.addTag($event, $event, MathFormulaType.GroupOpen);
        return;
      }
    }
  }

  handleSelectGroupClose($event) {
    if (this.tagModels?.length === 0) return;
    if (this.tagModels?.length > 0) {
      const tagGroupOpenModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupOpen
      );
      const tagGroupCloseModels = this.tagModels.filter(
        (tagModel) => tagModel.type === MathFormulaType.GroupClose
      );

      if (tagGroupOpenModels?.length > tagGroupCloseModels?.length) {
        const lastTag = this.tagModels[this.tagModels.length - 1];

        if (
          lastTag.type === MathFormulaType.Number ||
          lastTag.type === MathFormulaType.ObjClass
        ) {
          // 1 ')', ObjClass ')'
          this.addTag($event, $event, MathFormulaType.GroupClose);
          return;
        }

        if (lastTag.type === MathFormulaType.GroupClose) {
          // ) ')'
          this.addTag($event, $event, MathFormulaType.GroupClose);
          return;
        }

        if (tagGroupOpenModels?.length > 1) {
          const previousLastTag = this.tagModels[this.tagModels.length - 2];

          if (
            lastTag.type === MathFormulaType.GroupOpen &&
            previousLastTag.type !== MathFormulaType.GroupOpen &&
            previousLastTag.type !== MathFormulaType.Operator
          ) {
            // ( 1 + 2 '(' => ( 1 + 2 ')'
            lastTag.display = $event;
            lastTag.value = $event;
            lastTag.type = MathFormulaType.GroupClose;
            this.onFormulaChange.emit(this.tagModels);
            return;
          }
        }
      }
    }
  }

  handleSearch($event) {
    const searchKey = $event;
    this.getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      searchKey,
      this.DATA_TYPE
    );
  }

  handleClearAllTag($event) {
    this.tagModels = [];
  }

  handlePreview() {
    this.previewResult = '';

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

    // this.preview(this.id);
    this.quickPreview();
  }

  //#endregion

  //#region Method

  isReadonly(array, id) {
    return array?.length !== array?.findIndex((element) => element.id === id);
  }

  addTag(display, value, mathFormulaType) {
    const validTagModels = this.tagModels.filter((element) => {
      if (element.type === MathFormulaType.Number) {
        const value = Number(element.value);
        return !isNaN(value);
      }
      return true;
    });

    if (
      validTagModels[validTagModels.length - 1] !==
      this.tagModels[this.tagModels.length - 1]
    )
      return;

    this.tagModels = [
      ...validTagModels.map((element) => {
        if (element.type === MathFormulaType.Number) {
          const value = Number(element.value);
          element.display = value?.toString() ?? '';
          element.value = value;
        }
        element.readonly = true;
        return element;
      }),
      {
        display: display,
        value: value,
        readonly: false,
        type: mathFormulaType,
      },
    ];
  }

  publishEventToObjFieldConfig(data: LayerListModel) {
    this.selectedLayer = data;
    this.getList(
      this.selectedLayer.code,
      this.selectedLayer.subCode,
      '',
      this.DATA_TYPE
    );
    this._objFieldConfigComponent.refreshSearchBox();
  }

  isTagGroup(item: FormulaModel<any>) {
    return (
      item.type === MathFormulaType.GroupOpen ||
      item.type === MathFormulaType.GroupClose
    );
  }

  //#endregion
}
