import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjTypesListComponent } from './obj-types-list.component';

describe('ObjTypesListComponent', () => {
  let component: ObjTypesListComponent;
  let fixture: ComponentFixture<ObjTypesListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjTypesListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjTypesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
