import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefuseModalComponent } from './refuse-modal.component';

describe('RefuseModalComponent', () => {
  let component: RefuseModalComponent;
  let fixture: ComponentFixture<RefuseModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefuseModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RefuseModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
