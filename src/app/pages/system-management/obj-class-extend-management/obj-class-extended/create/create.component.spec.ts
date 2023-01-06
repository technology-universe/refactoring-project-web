import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateObjClassComponent } from './create.component';

describe('UpdateComponent', () => {
  let component: CreateObjClassComponent;
  let fixture: ComponentFixture<CreateObjClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateObjClassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateObjClassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
