import { Component, OnInit, Output, Input, ViewChild, EventEmitter, OnChanges, ChangeDetectorRef, AfterViewChecked } from '@angular/core';
import { animate, style, transition, trigger } from '@angular/animations';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { LayerListService } from '@core/services/layerlist/layerlist.service';
import { LayerFieldsModel, LayerEditorModel } from '@shared/models/layerlist.model';
import { Basic } from '@core/lib/basic';
import { ToastrService } from 'ngx-toastr';
import { ApiReturnModel } from '@shared/models/global.model';
import { MapService } from '../../shared/services/map.service';
import { ShapeModel } from '@shared/models/global.model';
import { PopupConfig } from '../../reused/popup-data/poup-data.config';
import { AutoFormDataModel } from "@reused/shared/models/popup.model";
import { PopupExtendComponent } from '../popup-data/popup-extend/popup-extend.component';

@Component({
    selector: 'zoning-popup-editor',
    templateUrl: './popup-editor.component.html',
    styleUrls: ['./popup-editor.component.scss'],
    animations: [
        trigger('popupAnimations', [
            transition(':enter', [
                style({ transform: 'translateY(-100%)' }),
                animate('200ms ease-in', style({ transform: 'translateY(0%)' }))
            ]),
            transition(':leave', [
                animate('200ms ease-in', style({ transform: 'translateY(-100%)' }))
            ])
        ])
    ]
})
export class PopupEditorComponent implements OnInit, OnChanges, AfterViewChecked {
    /****************************************
     **Component hiển thị giao diện popup****
     **chỉnh sửa + thêm mới các lớp dữ liệu**
     ****************************************/
    //#region variable golbal
    @Input() inputShape: ShapeModel;
    @Input() position: string;
    @Output() onClose = new EventEmitter<object>();
    @Output() onSubmit = new EventEmitter<object>();
    @Output() onSave = new EventEmitter<object>();
    @ViewChild(PopupExtendComponent) popupExtend;

    _data: any;
    _title: string = "";
    _layerData: LayerEditorModel;
    _returnData: object = {};
    _basicInforFields: string[] = PopupConfig.basicInforFields;
    _notShowingEditorFields: string[] = PopupConfig.notShowingEditorFields;
    _basicInforData: object;
    _detailInforData: object;

    _isShowBasicInfor: boolean = true;
    _isShowDetailInfor: boolean = true;
    _isMinimizePopup: boolean = false;
    _popupSize: string = 'md';

    _isCreatePopup: boolean = false;
    layerFields: LayerFieldsModel[] = [];

    coordinates: number[] = [];
    shapeFillInput: ShapeModel;

    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    content: string = "";
    isHiddenPopup: boolean = true;
    editedLongitude: string = "";
    editedLatitude: string = "";
    planningType = 'MOI';
    subCode = '';
    //#endregion

    constructor(public translate: TranslateService, private layerListService: LayerListService,
        private toast: ToastrService, private cdRef: ChangeDetectorRef) {
    }

    //#region init form
    ngOnInit(): void {
    }

    ngOnChanges() {
        if (this.inputShape) {
            this.shapeFillInput = this.inputShape;
            this.editedLongitude = this.inputShape.coordinates[0];
            this.editedLatitude = this.inputShape.coordinates[1];
        }
    }

    ngAfterViewChecked() {
        this.cdRef.detectChanges();
    }
    //#endregion

    //#region event emitter
    open(layerEditor: LayerEditorModel, data?: object) {
        this.isHiddenPopup = false;
        this._isMinimizePopup = false;
        this.resetPopup();

        if (data) this._isCreatePopup = false;
        else {
            this._isCreatePopup = true;
            this._notShowingEditorFields = PopupConfig.notShowingEditorCreateFields;
        }

        this._layerData = layerEditor;
        this._title = this._layerData.name;
        this._data = data;
        //edit coordinates
        if (this._data) {
            this.editedLatitude = this._data.shape.coordinates[1];
            this.editedLongitude = this._data.shape.coordinates[0];
            // if (this._data.shape.type == "Point") {
            //     this.mapService.dragPoint(this._data.shape, (e) => {
            //         this.editedLongitude = e[0];
            //         this.editedLatitude = e[1];
            //     });
            // }

            if (this._data.type) {
                this.planningType = this._data.type.code.split("_")[1];
            } else if (this._data.typeDetail) {
                this.planningType = this._data.typeDetail.code.split("_")[1];
            } else {
                this.planningType = 'MOI';
            }
        }

        this.getLayerFields(this._layerData.code, this._layerData.subCode)
    }

    close() {
        // if (this.mapService._sketchViewModel) {
        //     this.mapService._sketchViewModel.destroy();
        //     // this.mapService.removeAllHighlightFeature();
        //     // this.mapService.removeSketchToMap();
        // }
        // // this.mapService.resetDraw();
        this.closeAndRemoveGraphic();
    }

    submitUpdate() {
        this.onSubmit.emit(this._returnData);
        // if (this.mapService._sketchViewModel) {
        //     this.mapService._sketchViewModel.destroy();
        // }
        // this.mapService.removeAllHighlightFeature();
        // this.mapService.removeSketchToMap();
    }

    submitCreate() {
        if (this.validate()) {
            for (const [key, value] of Object.entries(this._returnData)) {
                if (this._returnData[key].type === 'ArrayObjType' && this._returnData[key].value && this._returnData[key].value.length == 0) {
                    this._returnData[key].value = null;
                }
            }
            this.onSubmit.emit(this._returnData);
        } else {
        }
    }

    saveUpdate() {
        let editResult = { ...this._basicInforData, ...this._detailInforData };
        //delete fields code when update
        //delete editResult["Code"]; 
        if (this._data.shape.type === "Point" && this.editedLongitude != this._data.shape.coordinates[0] && this.editedLatitude != this._data.shape.coordinates[1]) {
            // let coord = [parseFloat(this.editedLongitude), parseFloat(this.editedLatitude)];
            let coord = this.inputShape.coordinates;
            //edit coordinates
            editResult['shape'] = {
                type: this._data.shape.type,
                coordinates: coord
            }
            // //auto gen district & ward
            // let geom = this.mapService.getGeometryFromCoordinates(coord);
            // this.mapService.spatialQueryGetWardDistrict(geom, (e) => {
            //     editResult = { ...editResult, ...e };
            //     let returnData = {
            //         data: editResult,
            //         id: this._data.id
            //     }
            //     this.onSave.emit(returnData);
            // })
            const returnData = {
              data: editResult,
              id: this._data.id
            }
            this.onSave.emit(returnData);
        } else { // edit Polygon or not change coordinates Point
            let returnData = {
                data: editResult,
                id: this._data.id
            }
            this.onSave.emit(returnData);
        }
    }

    resetPopup() {
        this._data = null;
        this._title = "";
        this._basicInforData = {};
        this._detailInforData = {};
        this._returnData = {};
    }
    //#endregion event emitter

    //#region animation popup evt
    toggleBasicInfor() {
        this._isShowBasicInfor = !this._isShowBasicInfor;
    }

    toggleDetailInfor() {
        this._isShowDetailInfor = !this._isShowDetailInfor;
    }

    togglePopupMinimize() {
        this._isMinimizePopup = !this._isMinimizePopup;
    }

    togglePopupSize(size: string) {
        this._popupSize = size;
    }

    headerClick() {
        if (this._isMinimizePopup) this._isMinimizePopup = !this._isMinimizePopup;
    }
    //#endregion animation popup evt

    //#region show field
    getLayerFields(layerCode, layerSubCode) {
        try {
            this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.layerFields = result.data as LayerFieldsModel[];
                    // check allow share
                    this.layerFields = result.data.filter(item => item.allowShare === 1);
                    this.filterNotInputFields();
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.message);
            })
        } catch (error) {
            this.toast.error(error.message);
        }
    }

    checkNotShowingField(field: string) {
        if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
        else return true;
    }

    checkShowingField(field: string) {
        if (this._notShowingEditorFields.includes(field.toLowerCase())) return false;
        else return true;
    }

    filterNotInputFields() {
        for (let field of this.layerFields) {
            if (this.checkShowingField(field.code)) {
                if (field.dataType === "string") this._returnData[field.code] = {
                    type: field.dataType,
                    name: field.name,
                    seqNumber: field.seqNum,
                    value: this._isCreatePopup ? "" : this._data[Basic.lowercaseFirstLetter(field.code)],
                    apiUrl: field.apiURL ? field.apiURL : "",
                    componentUi: field.componentUI ? field.componentUI : "",
                    required: field.required ? field.required : 0
                } as AutoFormDataModel;

                if (field.dataType === "ObjType" && field.componentUI == "Combobox(SingleChoice)") {
                    let value;
                    if (this._isCreatePopup) value = null
                    else value = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)].code : null;

                    // if (this._layerData.code == "ITPElectricityEnergyDetail" && this._layerData.subCode == "110KV") {
                    //     value = "110KV";
                    // } else if (this._layerData.code == "ITPElectricityEnergyDetail" && this._layerData.subCode == "220KV") {
                    //     value = "220KV";
                    // } else if (this._layerData.code == "ITPElectricityEnergyDetail" && this._layerData.subCode == "550KV") {
                    //     value = "550KV";
                    // } 
                    this.subCode = this._layerData.subCode;
                    
                    this._returnData[field.code] = {
                        type: field.dataType,
                        name: field.name,
                        seqNumber: field.seqNum,
                        value: value,
                        apiUrl: field.apiURL ? field.apiURL : "",
                        componentUi: field.componentUI ? field.componentUI : "",
                        required: field.required ? field.required : 0
                    } as AutoFormDataModel;
                }

                if (field.dataType.includes("List") && field.componentUI == "Combobox(MultiChoice)") {
                    let value;
                    if (this._isCreatePopup) {
                        value = null
                    } else {
                        let currentValue = this._data[Basic.lowercaseFirstLetter(field.code)] ? this._data[Basic.lowercaseFirstLetter(field.code)] : null;
                        if (currentValue) {
                            value = [];
                            for (let item of currentValue) {
                                value.push(item.code)
                            }
                        } else {
                            value = null;
                        }
                    }
                    this._returnData[field.code] = {
                        type: "ArrayObjType",
                        name: field.name,
                        seqNumber: field.seqNum,
                        value: this._isCreatePopup ? null : value,//dạng string[]
                        apiUrl: field.apiURL ? field.apiURL : "",
                        componentUi: field.componentUI ? field.componentUI : "",
                        required: field.required ? field.required : 0
                    } as AutoFormDataModel;
                }

                if (field.dataType === "double" || field.dataType === "int") this._returnData[field.code] = {
                    type: field.dataType,
                    name: field.name,
                    seqNumber: field.seqNum,
                    value: this._isCreatePopup ? 0 : this._data[Basic.lowercaseFirstLetter(field.code)],
                    apiUrl: field.apiURL ? field.apiURL : "",
                    componentUi: field.componentUI ? field.componentUI : "",
                    required: field.required ? field.required : 0
                } as AutoFormDataModel;

                if (field.dataType === "Date" || field.dataType === "DateTime") this._returnData[field.code] = {
                    type: field.dataType,
                    name: field.name,
                    seqNumber: field.seqNum,
                    value: this._isCreatePopup ? null : this._data[Basic.lowercaseFirstLetter(field.code)],
                    apiUrl: field.apiURL ? field.apiURL : "",
                    componentUi: field.componentUI ? field.componentUI : "",
                    required: field.required ? field.required : 0
                } as AutoFormDataModel;
            }
        }
        this._basicInforData = Basic.sortObjectByArray(this._returnData, this._basicInforFields);
        this._detailInforData = Basic.diffenceBetweenObjects(this._returnData, this._basicInforData);
    }

    orderBySeqNumber = (old, nw) => {
        if (old.value.seqNumber > nw.value.seqNumber) {
            return 1
        } else {
            return -1
        }
    }
    //#endregion show field

    closeAndRemoveGraphic() {
        this.planningType = 'MOI';
        // this.mapService.removeDragGraphic();
        this.isHiddenPopup = true;
        this.resetPopup();
        this.popupExtend.close();
        this.onClose.emit();
    }

    openInfoModal(title: string, data: any, apiURL: any, item: any) {
        this.popupExtend.open('', data, apiURL, item);
        // this.getLayerFields('ITPMall', '');
        if (this._popupSize == 'lg') {
            this.popupExtend.position = 'top-right-extend';
        } else this.popupExtend.position = 'top-right';
    }

    actionPopupExtend($event) {
        if ($event && $event.type == "get") {
            for (const [key] of Object.entries(this._returnData)) {
                if (key === $event.key) {
                    this._returnData[key].value = $event.data.code;
                }
            }
        }
    }

    validate() {
        // check require
        let checkValid = true;
        for (const [key] of Object.entries(this._returnData)) {
            if ((this._returnData[key].required === 1 || this._returnData[key].required === 3) && (this._returnData[key].value === '' || !this._returnData[key].value || this._returnData[key].value === null)) {
                this.toast.warning('Vui lòng nhập ' + this._returnData[key].name + '.');
                return false
            }
        }
        return checkValid;
    }
}
