import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LetterModalAssignCompleteComponent } from './modal-assign-complete.component';

describe('LetterModalAssignCompleteComponent', () => {
  let component: LetterModalAssignCompleteComponent;
  let fixture: ComponentFixture<LetterModalAssignCompleteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LetterModalAssignCompleteComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LetterModalAssignCompleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
