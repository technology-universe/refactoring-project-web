import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MallDetailDetailComponent } from './mall-detail-detail.component';

describe('MallDetailDetailComponent', () => {
  let component: MallDetailDetailComponent;
  let fixture: ComponentFixture<MallDetailDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MallDetailDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MallDetailDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
