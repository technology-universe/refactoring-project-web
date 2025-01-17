import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsChartInspectionComponent } from './tabs-chart-inspection.component';

describe('TabsChartInspectionComponent', () => {
  let component: TabsChartInspectionComponent;
  let fixture: ComponentFixture<TabsChartInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsChartInspectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsChartInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
