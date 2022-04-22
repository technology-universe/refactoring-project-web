import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalChangeUrlComponent } from './modal-change-url.component';

describe('ModalChangeUrlComponent', () => {
  let component: ModalChangeUrlComponent;
  let fixture: ComponentFixture<ModalChangeUrlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalChangeUrlComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalChangeUrlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
