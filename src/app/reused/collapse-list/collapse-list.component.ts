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
  //activeMenuId: number | string | null = null;
  activeMenuId: any = -1;

  // @Output() onSearch = new EventEmitter<any>();

  constructor(
    private routerService: Router, 
    public activatedRoute: ActivatedRoute
  ) { 

    // this.routerService.events.subscribe((val) => {
    //   if(val instanceof NavigationEnd){
    //     this.activeUrl = val.url;
    //   }
    // })

  }

  // ngOnInit(): void {
  //   this.activeUrl = this.routerService.url;
  //   if (!this.isCollapse) this.isCollapse = false;
  // }

  ngOnInit(): void {
    // this.activeUrl = this.routerService.url;
    // this.routerService.events.subscribe(event => {
    //   if (event instanceof NavigationEnd) {
    //     this.activeUrl = event.urlAfterRedirects;
    //   }
    // });
  }  

  toggleCollapse(){
    this.isCollapse = !this.isCollapse
  }
  
  trackById(_: number, item: any) {
    return item.id;
  }

  routingToURL(child: any) {
    this.activeMenuId = child.id;
    this.routerService.navigate([child.url, child.id]);
    console.log("child 6666666666666666 ",child)
  }

  // checkActive(data: any){
  //   const currentUrl = data?.url?.startsWith('/') ? data.url : ('/' + data.url);
  //   const url = currentUrl + "/" + data.id
  //   const result = this.activeUrl === url || this.activeUrl.includes(url + '/') || this.activeUrl.includes(url + '?');
  //   return result;
  // }


}
