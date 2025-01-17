import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsRecordInspectionComponent } from './tabs-record-inspection.component';

describe('TabsRecordInspectionComponent', () => {
  let component: TabsRecordInspectionComponent;
  let fixture: ComponentFixture<TabsRecordInspectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsRecordInspectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsRecordInspectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
