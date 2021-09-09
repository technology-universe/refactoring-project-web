import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ApiReturnModel } from '@shared/models/global.model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Validator } from '@core/lib/validator';
import { IndustrialClustersDetailService } from '../../../shared/services/industrial-clusters-detail.service';
import { IndustrialClustersModel } from '../../../shared/models/industrial-clusters.model';
import { DistrictModel, WardModel } from '@app/pages/category/shared/models/administrative-unit.model';
import { IndustrialClusterDetailModel, ObjTypeModel } from '@app/pages/zoning-management/shared/models/industrial-clusters-detail.model';
import { formatDate } from '@angular/common';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'market-detail-create',
  templateUrl: './market-detail-create.component.html',
  styleUrls: ['./market-detail-create.component.scss']
})
export class MarketDetailCreateComponent implements OnInit {

  /********************************
    **Component chỉnh sửa phân bổ quy hoạch chợ**
    ********************************/
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    @ViewChild(ConfirmModalComponent) deleteModal;

    @Input() indCltDetId: string;
    @Output() onClose = new EventEmitter<object>();
    @Input() industrialClusterCode: string;
    @Input() typeIndClt: string;
  
    @Output() choseLocationIndCltDetCre = new EventEmitter<object>();

    //#region variable constant
    title: string;
    subTitle: string;
    modalType: string;

    isHidden: boolean = true;
    listDetail: IndustrialClusterDetailModel

    indCluster: string = ""
    isShowCreate: boolean = false;
    isShowAllotmentDetail: boolean = false;

    changeCluster: boolean = false;
    actionFormGroup: FormGroup;
    listDistrictCodes: DistrictModel[] = [];
    listWardCodes: WardModel[] = [];
    listClusters: IndustrialClustersModel[] = [];
    listTypes: ObjTypeModel[] = [];
    isCreatePage: boolean = true;
    // PrimeNG TreeTable trong combobox
    hideTree: boolean;
    loading: boolean;
    //#endregion
    constructor(public toast: ToastrService,
        public translate: TranslateService,
        public industrialClustersDetailService: IndustrialClustersDetailService) {
    }

    ngOnInit(): void {
        this.actionFormGroup = new FormGroup({
            id: new FormControl(''),
            code: new FormControl('', [Validators.required]),
            name: new FormControl('', [Validators.required]),
            districtCode: new FormControl(''),
            wardCode: new FormControl(''),
            address: new FormControl(''),
            area: new FormControl('', [Validator.FloatValidator]),
            kiot: new FormControl('', [Validator.IntegerValidator]),
            kind: new FormControl(''),
            type: new FormControl(''),
            managementRole: new FormControl(''),
            investor: new FormControl(''),
            certificate: new FormControl(''),
            purpose: new FormControl(''),
            note: new FormControl(''),
            createdAt: new FormControl(''),
            updatedAt: new FormControl(''),
            // industrialClustersCode: new FormControl(''),
            // industrialClustersDetailType: new FormControl('')
        });

    }

    //#region load data & crud data
    loadData(id) {
        // try {
        //     this.industrialClustersDetailService.getDetail(id).subscribe(rs => {
        //         let result = rs as ApiReturnModel;
        //         if (result.code == 0) {
        //             this.listDetail = result.data;

        //             let listEco = this.listDetail['economicSectors']
        //             let eco = ''
        //             if (listEco.length > 0) {
        //                 for (let i = 0; i < listEco.length; i++) {
        //                     if (i == listEco.length - 1) {
        //                         eco = eco + listEco[i]['name']
        //                     }
        //                     else {
        //                         eco = eco + listEco[i]['name'] + ','
        //                     }
        //                 }
        //             }

        //             if (this.listDetail['district'] != null){
        //                 this.getWard(this.listDetail['district']['code'])
        //             }
        //             this.actionFormGroup.setValue({
        //                 id: this.listDetail.id,
        //                 code: this.listDetail.code,
        //                 name: this.listDetail.name,
        //                 districtCode: this.listDetail['district'] != null ? this.listDetail['district']['code'] : '',
        //                 wardCode: this.listDetail['ward'] != null ? this.listDetail['ward']['code'] : '',
        //                 address: this.listDetail.address,
        //                 area: this.listDetail.area,
        //                 kiot: this.listDetail.kiot,
        //                 kind: this.listDetail.kind,
        //                 type: this.listDetail.type,
        //                 managementRole: this.listDetail.managementRole,
        //                 investor: this.listDetail.investor,
        //                 certificate: this.listDetail.certificate,
        //                 purpose: this.listDetail['economicSectors'].length != 0 ? eco : null,
        //                 note: this.listDetail.note,
        //                 createdAt: this.listDetail.createdAt,
        //                 updatedAt: this.listDetail.updatedAt,
        //                 industrialClustersCode: this.listDetail.industrialClustersCode,
        //                 industrialClustersDetailType: this.listDetail.type != null ? this.listDetail.type.code : null
        //             });
        //             eco = ''
        //         } else {
        //             this.toast.error(result.message);
        //         }
        //     }, error => {
        //         this.toast.error(error.statusText);
        //     })
        // } catch (error) {
        //     this.toast.error(error.statusText);
        // }
    }

    submit() {
        // const form = this.actionFormGroup.value;
        // let data = form as IndustrialClusterDetailModel;
        // let ecoValue = []
        // this.listEconomicCodes.forEach(element => {
        //     ecoValue.push({
        //         'code': element
        //     })
        // });

        // let districValue = {
        //     'code': data.districtCode
        // }

        // let wardValue = {
        //     'code': data.wardCode
        // }

        // let typeValue = {
        //     'code': data.industrialClustersDetailType
        // }

        // let shape: any;
        // if (this.industrialClustersDetailService.districtWardCoord && this.industrialClustersDetailService.districtWardCoord !== null) {
        //     shape = {
        //         coordinates: [this.industrialClustersDetailService.districtWardCoord[0], this.industrialClustersDetailService.districtWardCoord[1]],
        //         type: "Point"
        //       }
        // } else shape = null;

        // const reqObjectData = {
        //     id: data.id ? data.id : null,
        //     code: data.code ? data.code : null,
        //     name: data.name ? data.name : null,
        //     district: data.districtCode ? districValue : null,
        //     ward: data.wardCode ? wardValue : null,
        //     address: data.address ? data.address : null,
        //     area: data.area ? data.area : null,
        //     kiot: data.kiot ? data.kiot : null,
        //     kind: data.kind ? data.kind : null,
        //     type: data.type ? data.type : null,
        //     managementRole: data.managementRole ? data.managementRole : null,
        //     investor: data.investor ? data.investor : null,
        //     certificate: data.certificate ? data.certificate : null,
        //     purpose: this.listEconomicCodes.length > 0 ? ecoValue : null,
        //     note: data.note ? data.note : null,
        //     createdAt: data.createdAt ? data.createdAt : null,
        //     updatedAt: data.updatedAt ? data.updatedAt : null,
        //     industrialClustersCode: data.industrialClustersCode ? data.industrialClustersCode : null,
        //     type: data.industrialClustersDetailType ? typeValue : null,
        //     shape: shape
        // }
        // if (data.id.toString() === '' || data.id == null) {
        //     // Tạo mới
        //     data.createdAt = formatDate(new Date().toISOString(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
        //     try {
        //         this.industrialClustersDetailService.create(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("create-success"));
        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // } else {
        //     // Cập nhật
        //     data.updatedAt = formatDate(new Date().toISOString(), 'yyyy-MM-dd HH:mm:ss', 'en-US')
        //     try {
        //         this.industrialClustersDetailService.update(reqObjectData).subscribe(rs => {
        //             let result = rs as ApiReturnModel;
        //             if (result.code == 0) {
        //                 this.toast.success(this.translate.instant("update-success"));

        //                 this.close()
        //             } else {
        //                 this.toast.error(result.message);
        //             }
        //         }, error => {
        //             this.toast.error(error.statusText);
        //         })
        //     } catch (error) {
        //         this.toast.error(error.statusText);
        //     }
        // }
    }

    back() {
        this.close()
    }

    //#endregion

    //#region validate form group
    get id() {
        return this.actionFormGroup.get('id');
    }

    get code() {
        return this.actionFormGroup.get('code');
    }

    get name() {
        return this.actionFormGroup.get('name')
    }

    get districtCode() {
        return this.actionFormGroup.get('districtCode')
    }

    get wardCode() {
        return this.actionFormGroup.get('wardCode')
    }

    get address() {
        return this.actionFormGroup.get('address')
    }

    get area() {
        return this.actionFormGroup.get('area')
    }

    get kiot() {
        return this.actionFormGroup.get('kiot')
    }

    get kind() {
        return this.actionFormGroup.get('kind')
    }

    get type() {
        return this.actionFormGroup.get('type')
    }

    get managementRole() {
        return this.actionFormGroup.get('managementRole')
    }

    get investor() {
        return this.actionFormGroup.get('investor')
    }

    get certificate() {
        return this.actionFormGroup.get('certificate')
    }

    get purpose() {
        return this.actionFormGroup.get('purpose')
    }

    get createdAt() {
        return this.actionFormGroup.get('createdAt')
    }

    get updatedAt() {
        return this.actionFormGroup.get('updatedAt')
    }

    get actionFormGroupControl() {
        return this.actionFormGroup.controls;
    }
    //#endregion

    //#region event emitter
    open() {
        this.isHidden = false;
        // Quận/huyện
        this.getDistrict()
        // Thông tin quy hoạch
        // this.getIndCluster()
        // Loại phân bổ
        // this.getIndClusterDetailType()

        //
        if (this.indCltDetId == "" || this.indCltDetId === undefined) {
            this.actionFormGroup.patchValue({
                industrialClustersCode: this.industrialClusterCode,
                industrialClustersDetailType: this.typeIndClt
            })
            this.isCreatePage = true
        }
        else {
            this.loadData(this.indCltDetId);
            this.isCreatePage = false
        }
    }

    close() {
        this.isHidden = true;
        this.actionFormGroup.reset()
        this.actionFormGroup.setValue({
            id: '',
            code: '',
            name: '',
            districtCode: '',
            wardCode: '',
            address: '',
            area: '',
            kiot: '',
            kind: '',
            type: '',
            managementRole: '',
            investor: '',
            certificate: '',
            purpose: '',
            note: '',
            createdAt: '',
            updatedAt: '',
        })
        this.listWardCodes = [];
        this.listDistrictCodes = []
        this.listDetail = null
        this.industrialClustersDetailService.districtWardCoord = null;
        this.onClose.emit();
    }

    unHide() {
        this.isHidden = false;
        this.industrialClustersDetailService.districtCode;
        this.actionFormGroup.patchValue({
            "districtCode": this.industrialClustersDetailService.districtCode
        });
        this.getWard(this.industrialClustersDetailService.districtCode, this.industrialClustersDetailService.wardCode);
    }
    //#endregion

    // LẤY QUẬN/HUYỆN
    getDistrict() {
        try {
            this.industrialClustersDetailService.getDistrict().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listDistrictCodes = result.data
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    // LẤY PHƯỜNG/XÃ
    getWard(districtCode: any, wardCode?: any) {
        if (districtCode) {
            try {
                this.industrialClustersDetailService.getWard(districtCode).subscribe(rs => {
                    let result = rs as ApiReturnModel;
                    if (result.code == 0) {
                        this.listWardCodes = result.data
                        if (wardCode !== "" && wardCode) {
                            this.actionFormGroup.patchValue({
                                "wardCode": this.industrialClustersDetailService.wardCode
                            });
                        }
                        console.log({getWardcode: this.wardCode.value});
                    } else {
                        this.toast.error(result.message);
                    }
                }, error => {
                    this.toast.error(error.statusText);
                })
            } catch (error) {
                this.toast.error(error.statusText);
            }
        }
    }
    // lẤY MÃ THÔNG TIN CCN
    getIndCluster() {
        try {
            this.industrialClustersDetailService.getIndCluster().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listClusters = result.data
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    // LẤY LOAI PHÂN BỔ
    getIndClusterDetailType() {
        try {
            this.industrialClustersDetailService.getIndClusterDetailType().subscribe(rs => {
                let result = rs as ApiReturnModel;
                if (result.code == 0) {
                    this.listTypes = result.data
                    this.listTypes = this.listTypes.filter(t => t.objClass == 'IndustrialClustersType')
                } else {
                    this.toast.error(result.message);
                }
            }, error => {
                this.toast.error(error.statusText);
            })
        } catch (error) {
            this.toast.error(error.statusText);
        }
    }

    deleteNodeSelect() {
        
        this.hideTree = true;
        this.listDetail = null
    }

    openChoseLocation() {
        this.choseLocationIndCltDetCre.emit({});
        this.isHidden = true;
    }

}
