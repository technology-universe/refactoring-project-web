import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabsRecordComponent } from './tabs-record.component';

describe('TabsRecordComponent', () => {
  let component: TabsRecordComponent;
  let fixture: ComponentFixture<TabsRecordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabsRecordComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabsRecordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
