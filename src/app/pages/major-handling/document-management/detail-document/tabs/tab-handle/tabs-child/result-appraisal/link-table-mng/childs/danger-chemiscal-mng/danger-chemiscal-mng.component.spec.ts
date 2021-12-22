import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DangerChemiscalMngForDocComponent } from './danger-chemiscal-mng.component';

describe('DangerChemiscalMngComponent', () => {
  let component: DangerChemiscalMngForDocComponent;
  let fixture: ComponentFixture<DangerChemiscalMngForDocComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DangerChemiscalMngForDocComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DangerChemiscalMngForDocComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
