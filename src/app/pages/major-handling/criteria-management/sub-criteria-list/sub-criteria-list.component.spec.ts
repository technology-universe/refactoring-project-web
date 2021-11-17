import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubCriteriaListComponent } from './sub-criteria-list.component';

describe('SubCriteriaListComponent', () => {
  let component: SubCriteriaListComponent;
  let fixture: ComponentFixture<SubCriteriaListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SubCriteriaListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SubCriteriaListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
