import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChemistryExplosiveCreateComponent } from './chemistry-explosive-create.component';

describe('ChemistryExplosiveCreateComponent', () => {
  let component: ChemistryExplosiveCreateComponent;
  let fixture: ComponentFixture<ChemistryExplosiveCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChemistryExplosiveCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChemistryExplosiveCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
