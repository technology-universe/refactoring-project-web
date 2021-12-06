import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CriteriaChildComponent } from './criteria-child.component';

describe('CriteriaChildComponent', () => {
  let component: CriteriaChildComponent;
  let fixture: ComponentFixture<CriteriaChildComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CriteriaChildComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CriteriaChildComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
