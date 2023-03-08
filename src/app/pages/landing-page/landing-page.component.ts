import { Component, OnInit } from '@angular/core';
import AOS from 'aos';
import { ScrollSpyService } from 'ng-spy';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  menu: any = [
    {
      id: 'home',
      name: 'Trang chủ',
      path: 'home',
    },
    {
      id: 'about',
      name: 'Giới thiệu',
      path: 'about',
    },
    {
      id: 'feature',
      name: 'Tính năng',
      path: 'feature',
    },
    {
      id: 'customer',
      name: 'Khách hàng',
      path: 'customer',
    },
    {
      id: 'roadmap',
      name: 'Lộ trình',
      path: 'roadmap',
    },
    {
      id: 'gallery',
      name: 'Thư viện',
      path: 'gallery',
    },
  ];
  isDarkMode: boolean = false;

  constructor(private spyService: ScrollSpyService) {}

  ngOnInit(): void {
    AOS.init();
  }

  ngAfterViewInit() {
    this.spyService.spy({ thresholdBottom: 50 });
  }

  handleChangeMode($event) {
    const checked = $event.target.checked;
    this.isDarkMode = checked;
  }
}
