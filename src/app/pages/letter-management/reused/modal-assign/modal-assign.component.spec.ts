import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LetterModalAssignComponent } from './modal-assign.component';

describe('LetterModalAssignComponent', () => {
  let component: LetterModalAssignComponent;
  let fixture: ComponentFixture<LetterModalAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LetterModalAssignComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LetterModalAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
