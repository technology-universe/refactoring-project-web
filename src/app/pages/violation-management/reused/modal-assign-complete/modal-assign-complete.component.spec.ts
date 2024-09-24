import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViolationLetterModalAssignCompleteComponent } from './modal-assign-complete.component';

describe('ViolationLetterModalAssignCompleteComponent', () => {
  let component: ViolationLetterModalAssignCompleteComponent;
  let fixture: ComponentFixture<ViolationLetterModalAssignCompleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViolationLetterModalAssignCompleteComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViolationLetterModalAssignCompleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
