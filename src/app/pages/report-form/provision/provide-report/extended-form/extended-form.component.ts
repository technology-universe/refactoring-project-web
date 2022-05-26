import { Component, OnInit } from '@angular/core';
import { BaseEntModel } from '@app/shared/models/main.model';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';

@Component({
    selector: 'app-extended-form',
    templateUrl: './extended-form.component.html',
    styleUrls: ['./extended-form.component.scss']
})
export class ExtendedFormComponent implements OnInit {
    scrollbarConfig: PerfectScrollbarConfigInterface = {};
    constructor() { }
    baseEntData: BaseEntModel = new BaseEntModel;


    ngOnInit(): void {
    }

    setData(data) {
        console.log(this.baseEntData);
        this.baseEntData = data;
    }

}
