import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChemistryExplosiveDetailCreateComponent } from './chemistry-explosive-detail-create.component';

describe('ChemistryExplosiveDetailCreateComponent', () => {
  let component: ChemistryExplosiveDetailCreateComponent;
  let fixture: ComponentFixture<ChemistryExplosiveDetailCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChemistryExplosiveDetailCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChemistryExplosiveDetailCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
