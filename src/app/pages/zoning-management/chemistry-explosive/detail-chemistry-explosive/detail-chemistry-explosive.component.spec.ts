import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailChemistryExplosiveComponent } from './detail-chemistry-explosive.component';

describe('DetailChemistryExplosiveComponent', () => {
  let component: DetailChemistryExplosiveComponent;
  let fixture: ComponentFixture<DetailChemistryExplosiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailChemistryExplosiveComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetailChemistryExplosiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
