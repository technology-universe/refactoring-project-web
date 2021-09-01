import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MallDetailComponent } from './mall-detail.component';

describe('MallDetailComponent', () => {
  let component: MallDetailComponent;
  let fixture: ComponentFixture<MallDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MallDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MallDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
