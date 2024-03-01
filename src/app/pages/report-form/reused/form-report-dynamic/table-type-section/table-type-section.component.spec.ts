import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableTypeSectionComponent } from './table-type-section.component';

describe('FormReportLoadComponent', () => {
  let component: TableTypeSectionComponent;
  let fixture: ComponentFixture<TableTypeSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TableTypeSectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableTypeSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
