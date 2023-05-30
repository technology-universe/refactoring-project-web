import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulaDesignFormComponent } from './formula-design-form.component';

describe('FormulaDesignFormComponent', () => {
  let component: FormulaDesignFormComponent;
  let fixture: ComponentFixture<FormulaDesignFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormulaDesignFormComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulaDesignFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
