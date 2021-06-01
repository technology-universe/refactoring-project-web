import { Component, OnInit, Input, ViewChild, OnChanges, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, Validators } from '@angular/forms'

import { ArcgisService } from '../../shared/services/arcgis.service'
@Component({
  selector: 'modify-data',
  templateUrl: './modify-data.component.html',
  styleUrls: ['./modify-data.component.scss']
})
export class ModifyDataComponent implements OnInit, OnChanges, OnDestroy {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData: any;
  @Input('listMethod') listMethod: any;
  constructor(private mapService: ArcgisService, private fB: FormBuilder) {
  }
  private cache = {
    "id": '',
    "layer": ''
  }
  public loadingDetail: boolean = false;
  public loadingSuccess: boolean = false;
  public formDetail: FormGroup = new FormGroup({});
  public selector = {}
  public listValueSelect = {}
  ngOnInit(): void {
    // this.mapService.getListDistrict()
    //   .subscribe((rs) => {
    //     console.table(rs.data)
    //   })
    // this.mapService.getById('f5d7a81d-74ec-4623-7f08-08d919d7ffb9', 'industrial-cluster')
    //   .subscribe(rs => {
    // for (let key in rs.data) {
    //   this.formDetail.addControl(`${key}`, new FormControl(rs.data[key]))
    // }
    // console.table(this.formDetail.value)
    // for (let key in rs.data) {
    //   console.log(rs.data[key])
    //   this.formDetail.addControl(`${key}`, new FormControl(rs.data[key]))
    //   // this.formDetail.patchValue({[`${key}`]: rs.data[key]})
    // }
    // })
    // this.mapService.getIndustrial('f5d7a81d-74ec-4623-7f08-08d919d7ffb9', 'industrial-cluster')
    // this.mapService.getIndustrial(this.listData['id'], this.listData['layer'])
    //   .subscribe(rs => {
    //     console.table(rs)
    //     for (let key in rs) {
    //       this.formDetail.addControl(`${key}`, new FormControl(rs[key]))
    //     }
    //   })
    // this.industrialClusterFormBuilder()
  }
  ngOnChanges(): void {
    if (this.listData['id'] && this.listData['layer']) {
      if (this.listData['id'] === this.cache['id'] && this.listData['layer'] === this.cache['layer']) return;
      this.loadingDetail = false;
      this.loadingSuccess = false;
      this.mapService.flattenApiGetById(this.listData['id'], this.listData['layer'])
        .subscribe(
          rs => {
            for (let key in this.formDetail.value) {
              this.formDetail.removeControl(key);
            }
            console.log(rs)
            if(rs["code"] != 0) {
              this.loadingDetail = true;
              return;
            }
            for (let key in rs['data']) {
              this.formDetail.addControl(`${key}`, new FormControl(rs['data'][key]['value']));
              this.selector[key] = rs['data'][key]['selector'];
              if (this.selector[key]) {
                // this.listValueSelect[key] = [{ value: rs[key]['value'], name: rs[key]['name']}]
                this.loadListOption(key);
              }
            }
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

  industrialClusterFormBuilder() {
    // this.formDetail = new FormGroup({
    //   'id': new FormControl(''),
    //   'createdAt': new FormControl(''),
    //   'updatedAt': new FormControl(''),
    //   'status': new FormControl(''),
    //   'statusUpdAt': new FormControl(''),
    //   'name': new FormControl(''),
    //   'address': new FormControl(''),
    //   'establishYear': new FormControl(''),
    //   'functions': new FormControl(''),
    //   'area': new FormControl(''),
    //   'geoLocAdvantages': new FormControl(''),
    //   'operationTime': new FormControl(''),
    //   'fillingRate': new FormControl(''),
    //   'infrastructure': new FormControl(''),
    //   'humanResources': new FormControl(''),
    //   'service': new FormControl(''),
    //   'investAttractSectors': new FormControl(''),
    //   'landRentPrice': new FormControl(''),
    //   'factoryRentPrice': new FormControl(''),
    //   'constructPrice': new FormControl(''),
    //   'investCosts': new FormControl(''),
    //   'transportCosts': new FormControl(''),
    //   'contact': new FormControl(''),
    //   'areaMap': new FormControl(''),
    //   'electricCosts': new FormControl(''),
    //   'waterCosts': new FormControl(''),
    //   'laborCosts': new FormControl('')
    // });
    // this.formTemplete = [
    //   'id', 'name', 'createdAt', 'updatedAt', 'status', 'statusUpdAt',
    //   'address', 'establishYear', 'functions', 'area', 'geoLocAdvantages',
    //   'operationTime', 'fillingRate', 'infrastructure', 'humanResources', 'service',
    //   'investAttractSectors', 'landRentPrice', 'factoryRentPrice', 'constructPrice', 'investCosts',
    //   'transportCosts', 'contact', 'areaMap', 'electricCosts', 'waterCosts', 'laborCosts'
    // ]
  }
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
  }

  public getOptionValue(event) {
    return event
  }
  showCheck() {
    console.log(this.formDetail.value)
  }
}