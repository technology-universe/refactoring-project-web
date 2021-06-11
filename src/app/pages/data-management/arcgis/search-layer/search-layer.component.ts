import { Component, OnInit, Input, ElementRef, ViewChild, Output, EventEmitter, OnChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms'

import { ToastrService } from 'ngx-toastr';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import * as XLSX from 'xlsx';
import * as FileSaver from 'file-saver';

import { ResultSearch, IndustrialCluster } from '../../shared/models/menu'
import { ArcgisService } from '../../shared/services/arcgis.service'
@Component({
  selector: 'search-layer',
  templateUrl: './search-layer.component.html',
  styleUrls: ['./search-layer.component.scss']
})
export class SearchLayerComponent implements OnInit, OnChanges {
  @Input('flagChange') flagChange: boolean;
  @Input('listData') listData;
  @Input('listMethod') listMethod: {
    "drawPoint": () => void,
    "drawPolygon": () => void,
    "clear": () => void,
    "moveTo": (coordinates, zoom) => void,
    "changeMenu": () => void
  };
  @Output('sendData') sendData = new EventEmitter<Object>()
  public scrollbarConfig: PerfectScrollbarConfigInterface = { suppressScrollX: false };
  public active: string;
  public loadSearch = true;
  public page: number = 1;
  public pageSize: number = 5;
  public totalResultSearch: number = 0;
  public searchQuery: string = "";
  public listResultSearchAttr: any[] = [];
  public allResultSearchAttr: IndustrialCluster[] = [];
  public layerTabAttr = new FormControl("", [Validators.required])
  public layerTabArea = new FormControl("", [Validators.required])
  constructor(private toast: ToastrService, private mapService: ArcgisService) { }

  public ngOnInit(): void {
  }
  public ngOnChanges(): void {
    if(this.layerTabAttr.value != "") this.search();  
  }
  public getSearchQuery(event) {
    this.searchQuery = event
  }
  public search() {
    this.loadSearch = false;
    this.page = 1;
    this.mapService.getPagingDataLayer(this.page, this.pageSize, 'asc', 'id', this.searchQuery['search_string'], this.layerTabAttr.value)
      .subscribe(
        rs => {
          if(rs.code != 0){
            this.listResultSearchAttr = []
            this.loadSearch = true
            return
          }
          this.totalResultSearch = rs.data.totalElements
          const collectBag: any[] = []
          for (const [index, element] of rs.data.content.entries()) {
            collectBag.push({
              "id": element['id'],
              "order": index + (this.page - 1) * this.pageSize + 1,
              "name": element['name'],
              "address": element['address'],
              "coordinates": element['shape']['coordinates'],
              "updatedAt": element['updatedAt']
            })
          }
          this.listResultSearchAttr = collectBag
          this.loadSearch = true
        },
        err => {
          this.listResultSearchAttr = []
          this.loadSearch = true
        })
  }
  public changeTab($event) {
    this.active = $event.nextId;
    if (this.active !== "area") {
      this.listMethod["clear"]()
    }
  }
  public moveToPoint(idx) {
    this.listMethod['moveTo'](this.listResultSearchAttr[idx]["coordinates"], 14)
  }
  public editData(id, idx) {
    // this.moveToPoint(idx - ((this.page - 1) * this.pageSize + 1))
    // console.log(id)
    this.sendData.emit({
      "id": id,
      "layer": this.layerTabAttr.value
    })
    this.listMethod['changeMenu']()
  }
  public exportToFile(fileName: string, element_id: string) {
    // if (!element_id) throw new Error('Element Id does not exists');

    // const tbl = document.getElementById(element_id);
    // const wb = XLSX.utils.table_to_book(tbl);
    // XLSX.writeFile(wb, fileName + '.xlsx');
    const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
    const EXCEL_EXTENSION = '.xlsx';
    // const convertCoordinate = (lstItem: ResultSearch[]) => {
    //   const result = []
    //   for (let item of lstItem) {
    //     result.push({
    //       'id': item['id'],
    //       'lable': item['lable'],
    //       'layer': item['layer'],
    //       'coordinates': item['coordinates'].toString(),
    //       'lastUpdate': item['lastUpdate']
    //     })
    //   }
    //   return result
    // }
    this.mapService.getAllDataLayer('asc', 'id', this.searchQuery['search_string'], this.layerTabAttr.value)
      .subscribe(rs => {
        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(rs.data)
        const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const data: Blob = new Blob([excelBuffer], { type: EXCEL_TYPE });
        FileSaver.saveAs(data, 'new_data.xlsx');
      })
    // const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(convertCoordinate(this.allResultSearchAttr))

  }
  public getFormTabAttr(event) {
    this.layerTabAttr.setValue(event.value)
  }
  public getFormTabArea(event) {
    this.layerTabArea.setValue(event.value)
  }

  public changePage($event) {
    this.page = $event as number;
    this.loadSearch = false
    this.mapService.getPagingDataLayer(this.page, this.pageSize, 'asc', 'id', this.searchQuery['search_string'], this.layerTabAttr.value)
      .subscribe(rs => {
        if(rs.code != 0){
          this.listResultSearchAttr = []
          this.loadSearch = true;
          return
        }
        const collectBag: any[] = []
        for (const [index, element] of rs.data.content.entries()) {
          collectBag.push({
            "id": element['id'],
            "order": index + (this.page - 1) * this.pageSize + 1,
            "name": element['name'],
            "address": element['address'],
            "coordinates": element['shape']['coordinates'],
            "updatedAt": element['updatedAt']
          })
        }
        this.listResultSearchAttr = collectBag
        this.loadSearch = true
      },
      err =>{
        this.listResultSearchAttr = []
        this.loadSearch = true
        console.log(err)
      })
  }
}
