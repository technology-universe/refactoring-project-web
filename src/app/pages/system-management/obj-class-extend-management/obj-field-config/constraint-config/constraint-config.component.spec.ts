import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConstraintConfigComponent } from './constraint-config.component';

describe('ConstraintConfigComponent', () => {
  let component: ConstraintConfigComponent;
  let fixture: ComponentFixture<ConstraintConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ConstraintConfigComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConstraintConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
