import { Component, OnInit, ViewChild, } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, NavigationEnd } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  active: string;
    @ViewChild('tabset') tabset;
    //pagination
    page: number = 1;
    pageSize: number = 10;

    searchKey: string = ''

    constructor(private location: Location, public toast: ToastrService, public translate: TranslateService,
        private routerService: Router, public activatedRoute: ActivatedRoute) {
        this.activatedRoute.params.subscribe(params => {
            this.active = params.id;
        })
    }
    ngOnInit(): void {
    }

    ngAfterViewInit(): void {
        if (!this.active) this.active = "formality";
        this.tabset.select(this.active);
    }

    changeTab($event) {
        this.active = $event.nextId;
        this.location.replaceState("category/shared/11");
    }

    
    submit(event) {
        console.log(event)
    }

    search($event: any){
        this.searchKey = $event.search_string
    }

}
