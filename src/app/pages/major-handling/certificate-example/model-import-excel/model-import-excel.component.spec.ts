import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelImportExcelComponent } from './model-import-excel.component';

describe('ModelImportExcelComponent', () => {
  let component: ModelImportExcelComponent;
  let fixture: ComponentFixture<ModelImportExcelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModelImportExcelComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ModelImportExcelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
