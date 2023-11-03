import { Component, Input, OnInit } from '@angular/core';
import { environment } from '@env/environment';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  readonly INFORMATION = environment.INFORMATION;
  
  @Input() menu: any;
  isDarkMode: boolean = JSON.parse(localStorage.getItem('isDarkMode'));
  isActiveMenu: boolean = false;

  constructor() {
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkMode ? 'dark' : 'light'
    );
  }

  ngOnInit(): void {}

  handleChangeMode($event) {
    const checked = $event.target.checked;
    this.isDarkMode = checked;
    localStorage.setItem('isDarkMode', JSON.stringify(this.isDarkMode));
    document.documentElement.setAttribute(
      'data-theme',
      this.isDarkMode ? 'dark' : 'light'
    );
  }

  handleToggleMenu($event) {
    this.isActiveMenu = !this.isActiveMenu;
  }

  handleCloseMenu($event, data) {
    $event.preventDefault();
    this.isActiveMenu = false;
  }
}
