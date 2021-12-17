import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditDigitizedRecordsComponent } from './edit-digitized-records.component';

describe('EditDigitizedRecordsComponent', () => {
  let component: EditDigitizedRecordsComponent;
  let fixture: ComponentFixture<EditDigitizedRecordsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EditDigitizedRecordsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditDigitizedRecordsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
