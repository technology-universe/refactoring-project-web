import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
    selector: 'app-detail-market',
    templateUrl: './detail-market.component.html',
    styleUrls: ['./detail-market.component.scss']
})
export class DetailMarketComponent implements OnInit {

    @Input() marketId: string;
    @Output() onClose = new EventEmitter<object>();

    isHidden: boolean = true;
    constructor() { }

    ngOnInit(): void {
    }

    open() {
        this.isHidden = false;
    }

}
