import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopupSummaryComponent } from './popup-summary.component';

describe('PopupDataComponent', () => {
  let component: PopupSummaryComponent;
  let fixture: ComponentFixture<PopupSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopupSummaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PopupSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
