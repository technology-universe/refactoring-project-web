import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupObjClassSelectionComponent } from './group-obj-class-selection.component';

describe('GroupObjClassSelectionComponent', () => {
  let component: GroupObjClassSelectionComponent;
  let fixture: ComponentFixture<GroupObjClassSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GroupObjClassSelectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupObjClassSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
