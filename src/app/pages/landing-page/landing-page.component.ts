import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NgImageSliderComponent } from 'ng-image-slider';
import AOS from 'aos';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  @ViewChild('nav') slider: NgImageSliderComponent;
  @ViewChild('home') home: ElementRef;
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
  isActiveMenu: boolean = false;
  constructor() {}

  ngOnInit(): void {
    AOS.init();
  }

  handleChangeMode($event) {
    const checked = $event.target.checked;
    this.isDarkMode = checked;
  }
  handleScrollToTop($event) {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });
  }
  handleToggleMenu($event) {
    this.isActiveMenu = !this.isActiveMenu;
  }
  handleCloseMenu($event, data) {
    $event.preventDefault();
    this.isActiveMenu = false;
  }
  handlePrevImageClick() {
    this.slider.prev();
  }
  handleNextImageClick() {
    this.slider.next();
  }
}
