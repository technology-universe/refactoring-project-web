import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DangerChemiscalMngComponent } from './danger-chemiscal-mng.component';

describe('DangerChemiscalMngComponent', () => {
  let component: DangerChemiscalMngComponent;
  let fixture: ComponentFixture<DangerChemiscalMngComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DangerChemiscalMngComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DangerChemiscalMngComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
