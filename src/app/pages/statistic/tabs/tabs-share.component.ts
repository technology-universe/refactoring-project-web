import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {Location} from '@angular/common'; 

@Component({
  selector: 'app-tabs-share',
  templateUrl: './tabs-share.component.html',
  styleUrls: ['./tabs-share.component.scss']
})
export class TabsShareComponent implements OnInit {
  active: string;
  @ViewChild('tabset') tabset;

  constructor( 
    public activatedRoute: ActivatedRoute,
    private location: Location,
    private router:Router) { 
    this.activatedRoute.params.subscribe(params => {
      this.active = params.id;
    })
  }
  ngOnInit(): void {
  }
  ngAfterViewInit(): void {
    if (!this.active) this.active = "dataTable";
    this.tabset.select(this.active); 
  }
  changeTab($event){
    this.active = $event.nextId;
    let url =this.router.url;
    this.location.replaceState(url +'/'+ this.active);
  }
  test(){
    alert('adasd')
  }
}
