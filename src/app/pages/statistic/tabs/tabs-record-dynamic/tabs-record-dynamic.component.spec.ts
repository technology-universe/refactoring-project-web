import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsRecordDynamicComponent } from './tabs-record-dynamic.component';

describe('TabsRecordComponent', () => {
  let component: TabsRecordDynamicComponent;
  let fixture: ComponentFixture<TabsRecordDynamicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsRecordDynamicComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsRecordDynamicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
