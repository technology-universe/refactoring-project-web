import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateDigitizedRecordComponent } from './create-digitized-record.component';

describe('CreateDigitizedRecordComponent', () => {
  let component: CreateDigitizedRecordComponent;
  let fixture: ComponentFixture<CreateDigitizedRecordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateDigitizedRecordComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateDigitizedRecordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
