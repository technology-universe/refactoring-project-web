import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AutoFormProcess } from '@app/core/lib/auto-form-process';
import { Basic } from '@app/core/lib/basic';
import { AuthService } from '@app/core/services/auth/auth.service';
import { FieldsService } from '@app/core/services/fields/fields.service';
import { LayerListService } from '@app/core/services/layerlist/layerlist.service';
import { ApiReturnModel } from '@app/shared/models/global.model';
import { LayerFieldsModel, LayerListModel } from '@app/shared/models/layerlist.model';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'map-selectbox-table',
    templateUrl: './selectbox-table.component.html',
    styleUrls: ['./selectbox-table.component.scss']
})
export class SelectboxTableComponent implements OnInit {

    @Input() centerPage: boolean;
    @Input() size: string;
    @Input() title: string;
    @Input() apiUrl: string;
    @Input() currentValue: any[] = [];
    @Input() disabled: boolean;
    @Output() onSelect = new EventEmitter<any>();

    @ViewChild('selectBoxTableModal') modal: any;
    scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
    closeResult: string;
    modalReference: NgbModalRef;

    showingData: any = [];
    page: number = 1;
    pageSize: number = 10;
    sortOrder: string = "asc";
    sortBy: string = "";
    searchKey: string = "";
    eqptId: string = "";
    totalPage: number;
    isShowLoading: boolean = false;
    childLayer: LayerListModel = new LayerListModel;
    childFields: LayerFieldsModel[] = [];
    notShowingFields: string[] = ["id", "createdat", "updatedat", "statusupdat", "shape", "district", "ward", "objectid", "phonenumber", "email", "note", "arealand"];
    childObjClassCode: string = "";
    objClassCode: string = "";

    isChanged: boolean = false;
    selectedData: any[] = [];
    beforeUpdate: any[] = [];
    seqNum: number = 1;
    removeList: any[] = [];
    searchId: any
    
    constructor(private fieldsService: FieldsService,
        private modalService: NgbModal,
        private toast: ToastrService,
        private layerListService: LayerListService,
        private authService: AuthService,
        ) {

    }

    ngOnInit(): void {
        if (!this.centerPage) this.centerPage = false;
        if (!this.title) this.title = "global_view-list";
        if (typeof this.disabled != "boolean") this.disabled = false;
        if (!this.currentValue) this.currentValue = [];
        if (!this.size) this.size = 'lg'; //size: sm, md, lg
        this.searchId = Basic.uuidGenerator();

        //this.loadData();
    }

    getLayerFields(layerCode, layerSubCode) {
        this.layerListService.getLayerFields(layerCode, layerSubCode).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                this.childFields = result.data as LayerFieldsModel[];
                for (let field of this.childFields) {
                    if (this.notShowingFields.includes(field.code.toLowerCase()) || !field.componentUI) this.childFields = Basic.removeObj(this.childFields, field);
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    getCurrentObjClass(layerCode, layerSubCode) {
        this.layerListService.getObjClassByCodeAndSubCode(layerCode, layerSubCode).subscribe(rs => {
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let data = result.data as LayerListModel[];
                for (let oc of data) {
                    if (oc.code.toLowerCase() === layerCode.toLowerCase()) {
                        this.childLayer = oc;
                        break;
                    }
                }
            } else {
                if (!this.authService.checkInvalidResponse(result)) this.toast.error(result.message);
            }
        }, error => {
            this.toast.error(error.message);
        })
    }

    loadData(removeList: any, searchKey: string = "") {
        this.isShowLoading = true;
        let apiUrl = this.apiUrl + `?searchKey=${searchKey}`
        this.fieldsService.getSelectboxForPopupEditor(apiUrl).subscribe(rs => {
            this.isShowLoading = false;
            let result = rs as ApiReturnModel;
            if (result.code == 0) {
                let showingData = result.data;
                showingData = showingData.filter(x => !removeList.includes(x.code))
                this.showingData = this.transform(showingData, this.selectedData)
            }
        }, error => {
            this.isShowLoading = false;
            this.toast.error(error.message);
        })
    }

    open(objClassCode: string, childObjClassCode: string, data: any, removeList: any) {
        this.modalReference = this.modalService.open(this.modal, {
            ariaLabelledBy: 'modal-basic-title',
            centered: this.centerPage,
            size: this.size
        });
        this.modalReference.result.then((result) => {
            this.closeResult = `Closed with: ${result}`;
        }, (reason) => {
            this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
        });

        this.selectedData = data
        this.objClassCode = objClassCode;
        this.childObjClassCode = childObjClassCode;
        this.removeList = removeList;
        this.loadData(this.removeList);
        this.getLayerFields(this.childObjClassCode, "");
        this.getCurrentObjClass(this.childObjClassCode, "");
    }

    private getDismissReason(reason: any): string {
        this.close()
        if (reason === ModalDismissReasons.ESC) {
            return 'by pressing ESC';
        } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
            return 'by clicking on a backdrop';
        } else {
            return `with: ${reason}`;
        }
    }

    close() {
        //this.onSelect.emit(this.currentValue)
        this.modalReference.close();
    }

    search($event) {
        this.page = 1;
        this.searchKey = $event.search_string;
        this.loadData(this.removeList, this.searchKey)
    }

    returnFieldData(objField: LayerFieldsModel, data) {
        let returnData;
        let returnVal = "";
        for (const [key, value] of Object.entries(data)) {
            if (key.toLowerCase() === objField.code.toLowerCase()) {
                returnData = value;
                break;
            }
        }
        if (returnData) {
            let checkTypeReturnString = ["string", "double", "int", "number", "float"];
            if (checkTypeReturnString.includes(objField.dataType)) returnVal = returnData;
            if (objField.componentUI == "TextArea") returnVal = AutoFormProcess.formatTextArea(returnData);
            if (objField.componentUI == "Combobox(SingleChoice)") returnVal = returnData.name;
            if (objField.componentUI == "Combobox(MultiChoice)") {
                if (returnData && returnData.length > 0) {
                    returnVal = ""
                    for (let data of returnData) {
                        if (returnVal == "") returnVal = returnVal.concat(data.name);
                        else returnVal = returnVal.concat("<br>" + data.name);
                    }
                }
            }
            if (objField.dataType === "Date") returnVal = Basic.formatDate(returnData);
            if (objField.dataType === "DateTime") returnVal = Basic.formatDateTime(returnData);
            if (returnVal) return returnVal;
            else return null;
        } else {
            return null;
        }
    }

    isChecked(data) {
        const id = data.id;
        if (!id) return;
        if (this.objClassCode == 'ConnectionLine' && this.childObjClassCode == 'ElectricPole') {
            if (this.selectedData.find((element) => element.electricPole.id === id)) {
                data.seqNum = this.selectedData.find((element) => element.electricPole.id === id).seqNum
            }
            return this.selectedData.find((element) => element.electricPole.id === id);
        } else {
            return this.selectedData.find((element) => element.id === id);
        }
    }

    handleCheck(data, isChecked) {
        let obj = this.selectedData
        var max = Math.max(...obj.map((p) => p.seqNum), 0);
        if (isNaN(max)) max = 0

        this.isChanged = true;
        if (isChecked) {
            data.seqNum = ++max;
            if (this.objClassCode == 'ConnectionLine' && this.childObjClassCode == 'ElectricPole') {
                let item = {
                    seqNum: data.seqNum.toString(),
                    electricPole: data
                }
                this.selectedData.push(item);
                this.showingData = this.transform(this.showingData, this.selectedData)
            } else {
                this.selectedData.push(data);    
            }
        } else {
            // let oldSeqNum = data.seqNum;
            if (this.objClassCode == 'ConnectionLine' && this.childObjClassCode == 'ElectricPole') {
                this.selectedData = this.selectedData.filter(
                    (selectedItem) => selectedItem.electricPole.id !== data.id
                );
                this.showingData = this.transform(this.showingData, this.selectedData)
            } else {
                this.selectedData = this.selectedData.filter(
                    (selectedItem) => selectedItem.id !== data.id
                );
            }
            //this.updateSeqNum(oldSeqNum)
            data.seqNum = ''
        }
    }

    update($event, data: any) {
        let text = $event.target.innerText;
        this.selectedData.forEach(item => {
            if (item.electricPole.id == data.id) {
                item.seqNum = text;
            }
        })
    }

    updateSeqNum(seqNum) {
        for (let i = 0; i < this.selectedData.length; i++) {
            if (this.selectedData[i].seqNum || this.selectedData[i].seqNum != '') {
                if (this.selectedData[i].seqNum > seqNum) {
                    this.selectedData[i].seqNum = (this.selectedData[i].seqNum - 1).toString();
                }
            }
        }
    }

    save() {
        this.onSelect.emit(this.selectedData)
        this.close();   
    }

    private transform(showingData: any, selectedData: any): any {
        let selectedItems = showingData.filter(o => {
            return o.id == (selectedData.find(u => u.electricPole.id == o.id) ?
                selectedData.find(u => u.electricPole.id == o.id).electricPole.id : '');
        });
        let unselectedItems = showingData.filter(o => {
            return o.id != (selectedData.find(u => u.electricPole.id == o.id) ?
                selectedData.find(u => u.electricPole.id == o.id).electricPole.id : '');
        });
        return [...selectedItems, ...unselectedItems];
    }
}
