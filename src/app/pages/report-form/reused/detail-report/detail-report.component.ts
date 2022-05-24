import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';


@Component({
	selector: 'app-detail-report',
	templateUrl: './detail-report.component.html',
	styleUrls: ['./detail-report.component.scss']
})
export class DetailReportComponent implements OnInit {
  menuURL : string = ""

	constructor(
		private location: Location
	) { }

	ngOnInit(): void {
    this.checkMenuType();
	}

	checkMenuType() {
		let url = window.location.pathname;
    let check = url.includes("management");
    console.log(check);
    return check;
	}


	back() {
		// let back = window.location.pathname;
		// console.log(back);
		// alert("tro lai");
		this.location.back();
	}

}
