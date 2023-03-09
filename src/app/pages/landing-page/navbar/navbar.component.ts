import { Component, Input, OnInit } from '@angular/core';
import { ScrollSpyService } from 'ng-spy';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  @Input() menu: any;
  @Input() isDarkMode: boolean = false;

  isActiveMenu: boolean = false;

  constructor(private spyService: ScrollSpyService) {}

  ngOnInit(): void {}

  ngAfterViewInit() {
    this.spyService.spy({ thresholdBottom: 50 });
  }

  handleChangeMode($event) {
    const checked = $event.target.checked;
    this.isDarkMode = checked;
    // const tags = document.getElementsByTagName('body');
    // tags.item(0).classList.toggle('dark');
    document.documentElement.setAttribute("data-theme", this.isDarkMode ? "dark" : "light");
  }

  handleToggleMenu($event) {
    this.isActiveMenu = !this.isActiveMenu;
  }

  handleCloseMenu($event, data) {
    $event.preventDefault();
    this.isActiveMenu = false;
  }
}
