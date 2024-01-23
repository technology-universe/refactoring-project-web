import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CopyObjClassComponent } from './copy.component';

describe('UpdateComponent', () => {
  let component: CopyObjClassComponent;
  let fixture: ComponentFixture<CopyObjClassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CopyObjClassComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CopyObjClassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
