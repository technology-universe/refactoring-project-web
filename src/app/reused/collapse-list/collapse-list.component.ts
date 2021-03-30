import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'collapse-list',
  templateUrl: './collapse-list.component.html',
  styleUrls: ['./collapse-list.component.scss']
})
export class CollapseListComponent implements OnInit {

  @Input() id:string;
  @Input() isCollapse: boolean;
  @Input() listData: any[];
  @Input() listName: string;
  activeUrl: string = "";

  // @Output() onSearch = new EventEmitter<any>();

  constructor(private routerService: Router, public activatedRoute: ActivatedRoute) { 
    this.routerService.events.subscribe((val) => {
      if(val instanceof NavigationEnd){
        this.activeUrl = val.url;
        console.log(this.activeUrl)
      }
    })
  }

  ngOnInit(): void {
    this.activeUrl = this.routerService.url;

    if (!this.isCollapse) this.isCollapse = false;
  }

  toggleCollapse(){
    this.isCollapse = !this.isCollapse
  }

  routingToURL(data: any){
    console.log(data)
    this.routerService.navigate([data.url], {queryParams: {id: data.id}});
  }

  checkActive(data: any){
    let url = "/" + data.url + "?id=" + data.id
    if (this.activeUrl === url) return true;
    else return false;
  }

}
