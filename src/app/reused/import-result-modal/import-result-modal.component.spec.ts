import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportResultModalComponent } from './import-result-modal.component';

describe('ExportResultModalComponent', () => {
  let component: ImportResultModalComponent;
  let fixture: ComponentFixture<ImportResultModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ImportResultModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportResultModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
