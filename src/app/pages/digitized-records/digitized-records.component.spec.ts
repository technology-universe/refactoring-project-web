import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DigitizedRecordsComponent } from './digitized-records.component';

describe('DigitizedRecordsComponent', () => {
  let component: DigitizedRecordsComponent;
  let fixture: ComponentFixture<DigitizedRecordsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DigitizedRecordsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DigitizedRecordsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
