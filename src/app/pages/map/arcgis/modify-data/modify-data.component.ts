import { Component, OnInit, Input, ViewChild, OnChanges } from '@angular/core';
import { FormControl, FormGroup, FormBuilder, Validators } from '@angular/forms'

import { ArcgisService } from '../../shared/services/arcgis.service'
@Component({
  selector: 'modify-data',
  templateUrl: './modify-data.component.html',
  styleUrls: ['./modify-data.component.scss']
})
export class ModifyDataComponent implements OnInit, OnChanges {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData: any;
  @Input('listMethod') listMethod: any;
  constructor(private mapService: ArcgisService, private fB: FormBuilder) {

  }

  public formDetail: FormGroup = new FormGroup({});
  public formTemplete: string[] = []
  ngOnInit(): void {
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
    this.mapService.getIndustrial('f5d7a81d-74ec-4623-7f08-08d919d7ffb9', 'industrial-cluster')
      .subscribe(rs => {
        console.table(rs)
        for(let key in rs){
          this.formDetail.addControl(`${key}`, new FormControl(rs[key]))
        }
      })
    this.industrialClusterFormBuilder()
  }
  ngOnChanges(): void {
    // if (this.listData) {
    //   this.mapService.getById(this.listData['id'], this.listData['layer'])
    //     .subscribe(rs => {
    //       console.log(rs.data)
    //       for (let key in rs.data) {
    //         this.formDetail.patchValue({
    //           key: rs.data[key]
    //         })
    //       }
    //     });
    // }
  }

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
    this.formTemplete = [
      'id', 'name', 'createdAt', 'updatedAt', 'status', 'statusUpdAt',
      'address', 'establishYear', 'functions', 'area', 'geoLocAdvantages',
      'operationTime', 'fillingRate', 'infrastructure', 'humanResources', 'service',
      'investAttractSectors', 'landRentPrice', 'factoryRentPrice', 'constructPrice', 'investCosts',
      'transportCosts', 'contact', 'areaMap', 'electricCosts', 'waterCosts', 'laborCosts'
    ]
  }
  mallFormBuilder() {
    this.formDetail = new FormGroup({
      'layer': new FormControl('', [Validators.required])
    });
  }
  marketFormBuilder() {

  }
  showCheck() {
    console.log(this.formDetail.value)
  }
}