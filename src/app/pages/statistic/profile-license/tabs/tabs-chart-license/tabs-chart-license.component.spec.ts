import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsChartLicenseComponent } from './tabs-chart-license.component';

describe('TabsChartLicenseComponent', () => {
  let component: TabsChartLicenseComponent;
  let fixture: ComponentFixture<TabsChartLicenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsChartLicenseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsChartLicenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
