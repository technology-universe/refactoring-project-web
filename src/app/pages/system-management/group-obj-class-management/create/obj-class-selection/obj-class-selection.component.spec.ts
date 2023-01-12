import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjClassSelectionComponent } from './obj-class-selection.component';

describe('ObjClassSelectionComponent', () => {
  let component: ObjClassSelectionComponent;
  let fixture: ComponentFixture<ObjClassSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjClassSelectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjClassSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
