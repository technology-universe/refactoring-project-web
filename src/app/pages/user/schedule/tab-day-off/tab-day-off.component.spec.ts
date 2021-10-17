import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabDayOffComponent } from './tab-day-off.component';

describe('TabDayOffComponent', () => {
  let component: TabDayOffComponent;
  let fixture: ComponentFixture<TabDayOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TabDayOffComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TabDayOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
