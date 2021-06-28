import { Component, OnInit, Input, ViewChild, OnChanges, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, Validators } from '@angular/forms'

import { ConfirmModalComponent } from '@reused/confirm-modal/confirm-modal.component';
import { NotifyModalComponent } from '@reused/notify-modal/notify-modal.component';
import { ArcgisService } from '../../shared/services/arcgis.service'
@Component({
  selector: 'modify-data',
  templateUrl: './modify-data.component.html',
  styleUrls: ['./modify-data.component.scss']
})
export class ModifyDataComponent implements OnInit, OnChanges, OnDestroy {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData: any;
  @Input('listMethod') listMethod: {
    "return": () => void
  };
  @ViewChild(ConfirmModalComponent) deleteModal;
  @ViewChild(NotifyModalComponent) notifyModal;
  constructor(private mapService: ArcgisService, private fB: FormBuilder) {
  }
  private cache = {
    "id": '',
    "layer": ''
  }
  public showData: any;
  public loadingDetail: boolean = false;
  public loadingSuccess: boolean = false;
  public formDetail: FormGroup = new FormGroup({});
  public selector = {}
  public listValueSelect = {}
  public title: string;
  public subTitle: string;
  public modalType: string;
  ngOnInit(): void {
  }
  ngOnChanges(): void {
    if (this.listData['id'] && this.listData['layer']) {
      if (this.listData['id'] === this.cache['id'] && this.listData['layer'] === this.cache['layer']) return;
      this.cache = {
        "id": this.listData['id'],
        "layer": this.listData['layer']
      }
      this.loadingDetail = false;
      this.loadingSuccess = false;
      this.mapService.flattenApi_getById(this.listData['id'], this.listData['layer'])
        .subscribe(
          rs => {
            if (rs["code"] != 0) {
              this.loadingDetail = true;
              return;
            }
            for (let key in this.formDetail.value) {
              this.formDetail.removeControl(key);
            }
            for (let key in rs['data']) {
              if(rs['data'][key]['required']){
                this.formDetail.addControl(`${key}`, new FormControl(rs['data'][key]['value'], Validators.required));
              } else {
                this.formDetail.addControl(`${key}`, new FormControl(rs['data'][key]['value']));
              }             
              this.selector[key] = rs['data'][key]['selector'];
              if (this.selector[key]) {
                this.loadListOption(key);
              }
            }
            this.showData = this.formDetail.value
            this.loadingSuccess = true;
            this.loadingDetail = true;
          },
          err => {
            console.log(err)
          }
        )
    }
  }
  ngOnDestroy(): void { }

  public loadListOption(key) {
    const hashReturn = {
      "shape": () => { },
      "district": () => {
        this.mapService.getListDistrict().subscribe(rs => {
          this.listValueSelect[key] = rs.data.map(item => {
            return { value: item.code, name: item.name }
          })
        })
      },
      "ward": () => {
        this.mapService.getListWard().subscribe(rs => {
          this.listValueSelect[key] = rs.data.map(item => {
            return { value: item.code, name: item.name }
          })
        })
      }
    }
    if (!this.listValueSelect[key]) hashReturn[key]();
    else return []
  }
  public removeData() {
    this.title = "Xóa dữ liệu";
    this.subTitle = "Bạn có chắc chắn xóa";
    this.modalType = "danger";
    this.deleteModal.open();
  }
  submitDelete() {
    this.deleteModal.close()
    this.mapService.deleteDataLayer(this.listData['layer'], this.listData['id']).subscribe(
      rs => {
        if(rs.code != 0){
          this.title = "Dữ liệu chưa được xóa";
          this.subTitle = "";
          this.modalType = "warning";
          this.notifyModal.open();
          return
        }
        this.title = "Dữ liệu đã xóa";
        this.subTitle = "";
        this.modalType = "success";
        this.notifyModal.open();
        this.listMethod['return']()
      },
      err => {
        this.title = "Dữ liệu chưa được xóa";
        this.subTitle = "";
        this.modalType = "warning";
        this.notifyModal.open();
      }
    )
  }
  public getOptionValue(event) {
    this.formDetail.patchValue({ [event.name]: event.value })
  }
  public updateData() {
    this.loadingDetail = false;
    this.loadingSuccess = false;
    this.mapService.flattenApi_update(this.cache['layer'], this.cache['id'], this.formDetail.value)
      .subscribe(
        rs => {
          if (rs["code"] != 0) {
            this.loadingDetail = true;
            this.title = "Cập nhật thất bại";
            this.subTitle = "";
            this.modalType = "warning";
            this.notifyModal.open();
            return;
          }
          for (let key in this.formDetail.value) {
            this.formDetail.removeControl(key);
          }
          for (let key in rs['data']) {
            this.formDetail.addControl(`${key}`, new FormControl(rs['data'][key]['value']));
            this.selector[key] = rs['data'][key]['selector'];
            if (this.selector[key]) {
              // this.listValueSelect[key] = [{ value: rs[key]['value'], name: rs[key]['name']}]
              this.loadListOption(key);
            }
          }
          this.showData = this.formDetail.value
          this.loadingSuccess = true;
          this.loadingDetail = true;
        },
        err => {
          this.loadingDetail = true;
          this.title = "Cập nhật thất bại";
          this.subTitle = "";
          this.modalType = "warning";
          this.notifyModal.open();
          console.log(err)
        }
      )
  }

  get detailFormComtrol() {
    return this.formDetail.controls
  }
}