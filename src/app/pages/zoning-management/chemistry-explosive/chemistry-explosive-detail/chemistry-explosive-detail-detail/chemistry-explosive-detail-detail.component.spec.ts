import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChemistryExplosiveDetailDetailComponent } from './chemistry-explosive-detail-detail.component';

describe('ChemistryExplosiveDetailDetailComponent', () => {
  let component: ChemistryExplosiveDetailDetailComponent;
  let fixture: ComponentFixture<ChemistryExplosiveDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChemistryExplosiveDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChemistryExplosiveDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
