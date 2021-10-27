import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChemistryExplosiveComponent } from './chemistry-explosive.component';

describe('ChemistryExplosiveComponent', () => {
  let component: ChemistryExplosiveComponent;
  let fixture: ComponentFixture<ChemistryExplosiveComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChemistryExplosiveComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChemistryExplosiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
