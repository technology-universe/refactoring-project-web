import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HandleViolationComponent } from './handle-violation.component';

describe('HandleViolationComponent', () => {
  let component: HandleViolationComponent;
  let fixture: ComponentFixture<HandleViolationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HandleViolationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HandleViolationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
