import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAssignFinishComponent } from './modal-assign-finish.component';

describe('ModalAssignFinishComponent', () => {
  let component: ModalAssignFinishComponent;
  let fixture: ComponentFixture<ModalAssignFinishComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalAssignFinishComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalAssignFinishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
