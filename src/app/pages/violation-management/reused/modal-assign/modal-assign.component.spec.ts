import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViolationLetterModalAssignComponent } from './modal-assign.component';

describe('ViolationLetterModalAssignComponent', () => {
  let component: ViolationLetterModalAssignComponent;
  let fixture: ComponentFixture<ViolationLetterModalAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViolationLetterModalAssignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViolationLetterModalAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
