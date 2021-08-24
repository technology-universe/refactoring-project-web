import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValueTargetComponent } from './value-target.component';

describe('ValueTargetComponent', () => {
  let component: ValueTargetComponent;
  let fixture: ComponentFixture<ValueTargetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ValueTargetComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ValueTargetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
