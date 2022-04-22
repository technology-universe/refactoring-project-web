import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObjFieldListComponent } from './obj-field-list.component';

describe('ObjFieldListComponent', () => {
  let component: ObjFieldListComponent;
  let fixture: ComponentFixture<ObjFieldListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObjFieldListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ObjFieldListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
