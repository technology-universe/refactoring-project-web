import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
  selector: 'popup-data',
  templateUrl: './popup-data.component.html',
  styleUrls: ['./popup-data.component.scss']
})
export class PopupDataComponent implements OnInit {
  @Input() title:string;
  @Input() data: object;

  scrollbarConfig: PerfectScrollbarConfigInterface = {};
  content: string = "";
  isHiddenPopup: boolean = true;
  
  constructor(public translate: TranslateService) { 
  }

  ngOnInit(): void {
  }

  ngOnChanges(changes: SimpleChanges) {     
    this.data = changes.data.currentValue;
    console.log(changes.data.currentValue)
    this.loadData()
    // You can also use layerId.previousValue and 
    // layerId.firstChange for comparing old and new values
  }

  loadData(){
    this.content = "";
    if (this.data){
      this.content = `
      <table class="table table-borderless popup-table">
        <tbody>
      `;
      for (const [key, value] of Object.entries(this.data)) {
        if (key != "shape"){
          this.content += `<tr>
          <td class="popup-content-title"><b>${this.translate.instant("data-management-"+key)}</b>:</td>`;
  
          if (!value){
            this.content += 
            `<td class="popup-content-title"><i>${this.translate.instant('global_no-infor')}</i></td>
            </tr>`
          } else if (typeof value == "string" || typeof value == "number"){
            this.content += 
            `<td class="popup-content-title">${value+""}</td>
            </tr>`
          } else {
            this.content += 
            `<td class="popup-content-title">${value.name}</td>
            </tr>`
          }
        }
      }
      this.content += `</tbody>
      </table>`;
    } else {
      this.content = `<i class="not-found-content">${this.translate.instant('global_no-infor')}</i>`
    }
    let divTag = document.getElementById("tableOfContent") as HTMLDivElement;
    if (divTag) divTag.innerHTML = this.content;
  }

  open(){
    this.isHiddenPopup = false;
  }

  close(){
    this.isHiddenPopup = true;
  }
}


