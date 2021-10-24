import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChemistryExplosiveDetailComponent } from './chemistry-explosive-detail.component';

describe('ChemistryExplosiveDetailComponent', () => {
  let component: ChemistryExplosiveDetailComponent;
  let fixture: ComponentFixture<ChemistryExplosiveDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChemistryExplosiveDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChemistryExplosiveDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
