import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsCountInspectionComponent } from './tabs-count-inspection.component';

describe('TabsCountInspectionComponent', () => {
  let component: TabsCountInspectionComponent;
  let fixture: ComponentFixture<TabsCountInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsCountInspectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsCountInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
